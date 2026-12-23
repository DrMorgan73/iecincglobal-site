/* =====================================================================
   IEC Suite — Super Admin backend (December 23, 2026).

   Every office Super Admin button is authorized and audit-logged
   here, on the server, before the browser opens anything. Live
   status is probed from the asset backends at request time; counts
   that this project owns (partners, questionnaire submissions, demo
   invites) are read from their real stores. Where an asset exposes
   no status feed to the Suite, the answer says so as a red flag —
   a recorded figure is never dressed up as a live one.

   Folded into api/office-layout.js actions (no new Vercel function):
     GET  ?action=office-status&office=<id>
     GET  ?action=offices-status
     GET  ?action=audit-log&office=<id>
     POST { action: "office-action", office, op: "super-admin"|"probe" }
   All of them sit behind the Desk session check in that handler.

   Audit log: one Blob document, suite-admin-audit.json, in the same
   Office Blob store as the layout and invites. An action that
   cannot be audit-logged does not run — the caller gets an honest
   error instead of an unlogged Super Admin entry.
   ===================================================================== */

import { put, list } from "@vercel/blob";
import { readSubmissions, submissionsConfigured } from "./_questionnaire-store.js";
import { readInvites, invitesConfigured } from "./_demo-invites-store.js";
import { listContractors, contractorsDbConfigured } from "./_contractors-store.js";

export const AUDIT_PATHNAME = "suite-admin-audit.json";
const AUDIT_CAP = 500;

/* The server registry is the authority for where a Super Admin
   button may go. The browser asks; it never decides the target. */
export const OFFICE_BACKENDS = {
  "insnapp-auto": {
    probes: ["https://insnapp-auto-inssnapp.vercel.app/"],
    superAdmin: { kind: "post-handoff", aud: "insnapp-auto", url: "https://insnapp-auto-inssnapp.vercel.app/api/suite-handoff" },
    liveFeed: null,
    redFlag: "No tenant, order, or driver counts feed reaches the Suite yet. The Super Admin board itself is live behind the signed handoff."
  },
  "iec": {
    probes: ["https://iecincglobal.com/welcome.html", "https://partners.iecincglobal.com/"],
    superAdmin: { kind: "link", url: "/desk/contractors-admin.html" },
    liveFeed: "iec-internal",
    redFlag: null
  },
  "medexec": {
    probes: ["https://getmedexec.com/"],
    superAdmin: { kind: "demo-handoff", aud: "medexec", url: "https://getmedexec.com/demo/" },
    liveFeed: "demo-invites:medexec",
    redFlag: "Registry and case counts do not reach the Suite yet. Demo invite counts below are live from the Suite store."
  },
  "curavia": {
    probes: ["https://www.getcuravia.com/", "https://cura6.com/"],
    superAdmin: { kind: "demo-handoff", aud: "curavia", url: "https://getcuravia.com/demo/" },
    liveFeed: "demo-invites:curavia",
    redFlag: "Clinic and patient counts do not reach the Suite yet, and must never carry identifiable patient data. Demo invite counts below are live from the Suite store."
  },
  "arbexec": {
    probes: ["https://arbexec.com/", "https://app.arbexec.com/"],
    superAdmin: { kind: "link", url: "https://arbexec.com" },
    liveFeed: null,
    redFlag: "No case or principal counts feed reaches the Suite yet, and the ARBEXEC Super Admin handoff is not wired. The button opens the public site."
  },
  "insnapp": {
    probes: ["https://inssnapp.com/"],
    superAdmin: { kind: "demo-handoff", aud: "insnapp", url: "https://www.inssnapp.com/demo" },
    liveFeed: "demo-invites:insnapp",
    redFlag: "Clinic and recovered-appointment counts do not reach the Suite yet. Demo invite counts below are live from the Suite store."
  },
  "booklens": {
    probes: ["https://booklens-delta.vercel.app/"],
    superAdmin: { kind: "link", url: "https://booklens-delta.vercel.app" },
    liveFeed: null,
    redFlag: "No user counts feed reaches the Suite yet, and the BookLens Super Admin handoff is not wired. The button opens the app, where its own sign-in still applies."
  },
  "foundation": {
    probes: ["https://adriana-feliz-foundation.vercel.app/"],
    superAdmin: { kind: "link", url: "/desk/documents.html" },
    liveFeed: null,
    redFlag: "No donation or filing feed reaches the Suite yet. Foundation records open in Suite documents."
  },
  "bpc": {
    probes: ["https://bostonpaincenter.org/"],
    superAdmin: { kind: "link", url: "https://bostonpaincenter.org/admin/pictures.html" },
    liveFeed: null,
    redFlag: "No clinic counts feed reaches the Suite, and none may carry identifiable patient data. The website back office needs the clinic admin sign-in; a Suite handoff is not wired yet."
  },
  "fernandez": {
    probes: [],
    superAdmin: { kind: "link", url: "/desk/documents.html" },
    liveFeed: null,
    redFlag: "No public or staging address is recorded in the Suite, so there is nothing honest to probe. Campaign records open in Suite documents."
  }
};

export function auditConfigured() {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

async function readAudit() {
  const { blobs } = await list({ prefix: AUDIT_PATHNAME });
  const hit = blobs.find(b => b.pathname === AUDIT_PATHNAME);
  if (!hit) return [];
  const r = await fetch(hit.url + "?fresh=" + Date.now(), { cache: "no-store" });
  if (!r.ok) throw new Error("audit read " + r.status);
  const parsed = JSON.parse(await r.text());
  return Array.isArray(parsed) ? parsed : [];
}

/* Append one entry and return it. Throws when the store is not
   configured or the write fails — callers fail closed. */
export async function appendAudit(entry) {
  if (!auditConfigured()) throw new Error("audit_not_configured");
  const log = await readAudit();
  const record = { at: new Date().toISOString(), ...entry };
  log.push(record);
  await put(AUDIT_PATHNAME, JSON.stringify(log.slice(-AUDIT_CAP), null, 2), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json"
  });
  return record;
}

export async function auditFor(office, limit = 10) {
  const log = await readAudit();
  return log.filter(e => !office || e.office === office).slice(-limit).reverse();
}

/* One live probe of an asset backend. Reachability, HTTP status,
   latency, and the final address after redirects — nothing more
   is claimed than the server actually saw. */
export async function probeUrl(url, fetchImpl = fetch) {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const r = await fetchImpl(url, { method: "GET", redirect: "follow", signal: controller.signal });
    try { if (r.body && r.body.cancel) await r.body.cancel(); } catch (e) { /* body not needed */ }
    return { url, ok: r.status >= 200 && r.status < 400, httpStatus: r.status,
             latencyMs: Date.now() - started, finalUrl: r.url || url };
  } catch (e) {
    return { url, ok: false, httpStatus: null, latencyMs: Date.now() - started,
             finalUrl: url, error: e && e.name === "AbortError" ? "timeout" : String(e && e.message || e) };
  } finally {
    clearTimeout(timer);
  }
}

/* Live counts this project owns. Each source answers on its own;
   a source that is not configured or fails says so, by name. */
async function liveCounts(office) {
  const backend = OFFICE_BACKENDS[office];
  const counts = [];
  const errors = [];
  if (!backend || !backend.liveFeed) return { counts, errors };

  if (backend.liveFeed === "iec-internal") {
    if (contractorsDbConfigured()) {
      try { counts.push({ label: "Partners registered", value: (await listContractors()).length, source: "Partner Portal database" }); }
      catch (e) { errors.push("partners: " + String(e && e.message || e)); }
    } else errors.push("partners: database not configured");
    if (submissionsConfigured()) {
      try { counts.push({ label: "Questionnaire submissions", value: (await readSubmissions()).length, source: "Suite questionnaire store" }); }
      catch (e) { errors.push("questionnaires: " + String(e && e.message || e)); }
    } else errors.push("questionnaires: store not configured");
  }

  const demoAsset = backend.liveFeed.startsWith("demo-invites:")
    ? backend.liveFeed.slice("demo-invites:".length) : null;
  if (demoAsset || backend.liveFeed === "iec-internal") {
    if (invitesConfigured()) {
      try {
        const invites = await readInvites();
        const mine = demoAsset ? invites.filter(i => i.asset === demoAsset) : invites;
        counts.push({ label: demoAsset ? "Demo invites sent" : "Demo invites sent, all assets",
                      value: mine.length, source: "Suite demo invite store" });
        counts.push({ label: "Demo NDAs signed",
                      value: mine.filter(i => i.status === "nda_signed").length,
                      source: "Suite demo invite store" });
      } catch (e) { errors.push("demo invites: " + String(e && e.message || e)); }
    } else errors.push("demo invites: store not configured");
  }
  return { counts, errors };
}

export async function officeStatus(office, fetchImpl = fetch) {
  const backend = OFFICE_BACKENDS[office];
  if (!backend) return null;
  const probes = await Promise.all(backend.probes.map(u => probeUrl(u, fetchImpl)));
  const { counts, errors } = await liveCounts(office);
  return {
    office,
    checkedAt: new Date().toISOString(),
    reachable: probes.length ? probes.every(p => p.ok) : null,
    probes,
    liveCounts: counts,
    liveErrors: errors,
    superAdminKind: backend.superAdmin.kind,
    redFlag: backend.redFlag
  };
}

export async function allOfficesStatus(fetchImpl = fetch) {
  const ids = Object.keys(OFFICE_BACKENDS);
  const statuses = await Promise.all(ids.map(id => officeStatus(id, fetchImpl)));
  return Object.fromEntries(statuses.map(s => [s.office, s]));
}

/* Authorize one office action: known office, known operation,
   audit entry written first, then the instruction the browser
   may carry out. Unknown anything is refused, never guessed. */
export async function authorizeOfficeAction({ office, op, user }) {
  const backend = OFFICE_BACKENDS[office];
  if (!backend) return { ok: false, status: 400, error: "unknown_office" };
  if (op !== "super-admin" && op !== "probe") return { ok: false, status: 400, error: "unknown_op" };
  let audit;
  try {
    audit = await appendAudit({ office, op, user: user || "desk", kind: backend.superAdmin.kind });
  } catch (e) {
    return { ok: false, status: 503, error: "audit_unavailable",
             detail: "The action was not run because it could not be audit-logged: " + String(e && e.message || e) };
  }
  if (op === "probe") {
    return { ok: true, audit, status: await officeStatus(office) };
  }
  return { ok: true, audit, instruction: { ...backend.superAdmin } };
}

export const _suiteAdminInternals = { readAudit };
