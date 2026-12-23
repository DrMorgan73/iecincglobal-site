/* Suite Super Admin backend (December 23, 2026): authorized,
   audit-logged office actions; live probes; honest red flags.
   Runs the real office-layout handler against the Blob mock and a
   fetch mock — no network, no real Blob writes.
   Run: node scripts/suite-admin.test.mjs (exit 1 on any failure) */
import crypto from "node:crypto";
import { register } from "node:module";
register("./testing/blob-hooks.mjs", import.meta.url);
const blobMock = await import("./testing/blob-mock.mjs");

const SECRET = "test-desk-secret";
process.env.DESK_SESSION_SECRET = SECRET;
process.env.BLOB_READ_WRITE_TOKEN = "test-blob-token";
delete process.env.DATABASE_URL;
delete process.env.POSTGRES_URL;
delete process.env.NEON_DATABASE_URL;

let probeHits = [];
globalThis.fetch = async (url) => {
  const u = String(url);
  if (u.startsWith("https://blob.mock/")) {
    const path = u.slice("https://blob.mock/".length).split("?")[0];
    const rec = blobMock.__blobs.get(path);
    return { ok: !!rec, status: rec ? 200 : 404, url: u,
             text: async () => rec ? rec.content : "", json: async () => JSON.parse(rec.content) };
  }
  probeHits.push(u);
  return { ok: true, status: 200, url: u, body: null, text: async () => "", json: async () => ({}) };
};

const handler = (await import("../api/office-layout.js")).default;
let failed = 0;
const check = (name, cond, extra) => {
  if (cond) console.log(`  ok — ${name}`);
  else { failed++; console.log(`  FAIL — ${name}${extra !== undefined ? " :: " + JSON.stringify(extra) : ""}`); }
};
function cookie(user = "DrMorgan") {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const sig = crypto.createHmac("sha256", SECRET).update(`${user}.${exp}`).digest("hex");
  return `desk_session=${user}.${exp}.${sig}`;
}
async function call(method, url, body, withCookie = true) {
  let statusCode, payload;
  const res = { status(c) { statusCode = c; return this; },
                json(o) { payload = o; return this; },
                setHeader() {}, end(t) { payload = JSON.parse(t); } };
  await handler({ method, url, headers: withCookie ? { cookie: cookie() } : {}, body }, res);
  return { statusCode, payload };
}

/* Auth gate first: nothing runs unauthenticated. */
let r = await call("GET", "/api/office-layout?action=offices-status", null, false);
check("offices-status without session is 401", r.statusCode === 401, r);
r = await call("POST", "/api/office-layout", { action: "office-action", office: "iec", op: "super-admin" }, false);
check("office-action without session is 401", r.statusCode === 401, r);

/* Live status: probes run server-side, red flags stay honest. */
r = await call("GET", "/api/office-layout?action=office-status&office=insnapp-auto");
check("INSNAPP Auto status probes its backend", r.payload.ok && r.payload.status.probes.length === 1 && r.payload.status.reachable === true, r.payload);
check("INSNAPP Auto carries its red flag (no counts feed)", /RED|No tenant/.test(r.payload.status.redFlag || ""), r.payload.status.redFlag);
r = await call("GET", "/api/office-layout?action=office-status&office=fernandez");
check("Fernández probes nothing and says why", r.payload.ok && r.payload.status.reachable === null && r.payload.status.probes.length === 0 && !!r.payload.status.redFlag, r.payload);
r = await call("GET", "/api/office-layout?action=office-status&office=bogus");
check("unknown office is refused", r.statusCode === 400, r);
r = await call("GET", "/api/office-layout?action=offices-status");
check("all ten offices report status", r.payload.ok && Object.keys(r.payload.statuses).length === 10, Object.keys(r.payload.statuses || {}));

/* Actions: authorized server-side, audit-logged, instruction returned. */
r = await call("POST", "/api/office-layout", { action: "office-action", office: "insnapp-auto", op: "super-admin" });
check("INSNAPP Auto Super Admin authorized with post-handoff instruction",
  r.payload.ok && r.payload.instruction.kind === "post-handoff" && r.payload.instruction.aud === "insnapp-auto", r.payload);
check("action was audit-logged", r.payload.audit && r.payload.audit.office === "insnapp-auto" && r.payload.audit.user === "DrMorgan", r.payload.audit);
r = await call("POST", "/api/office-layout", { action: "office-action", office: "arbexec", op: "super-admin" });
check("ARBEXEC instruction is the honest link kind", r.payload.ok && r.payload.instruction.kind === "link", r.payload);
r = await call("POST", "/api/office-layout", { action: "office-action", office: "iec", op: "delete-everything" });
check("unknown operation is refused", r.statusCode === 400, r);
r = await call("GET", "/api/office-layout?action=audit-log&office=insnapp-auto");
check("audit log reads back the entry", r.payload.ok && r.payload.entries.length === 1 && r.payload.entries[0].op === "super-admin", r.payload);

/* Probe op executes server-side and logs too. */
probeHits = [];
r = await call("POST", "/api/office-layout", { action: "office-action", office: "booklens", op: "probe" });
check("probe op runs and returns live status", r.payload.ok && r.payload.status.reachable === true && probeHits.some(u => u.includes("booklens")), r.payload);

/* Layout behaviour is untouched. */
r = await call("GET", "/api/office-layout");
check("plain layout GET still works", r.payload.ok === true && "layout" in r.payload, r.payload);

if (failed) { console.error(`\n${failed} failure(s)`); process.exit(1); }
console.log("\nAll suite-admin tests passed.");
