/* IEC Suite rearrange (December 23, 2026): Lobby, one office per
   asset, regrouped navigation, zero placeholder attributes.
   Static checks only — no server, no network.
   Run: node scripts/suite-rearrange.test.mjs (exit 1 on any failure) */

import { readFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = p => readFileSync(join(ROOT, p), "utf8");

let failed = 0;
function check(name, cond, extra) {
  if (cond) console.log(`  ok — ${name}`);
  else { failed++; console.log(`  FAIL — ${name}${extra !== undefined ? " :: " + JSON.stringify(extra) : ""}`); }
}

const deskJs = read("desk/desk.js");
const officesJs = read("desk/offices.js");
const lobby = read("index.html");
const login = read("desk/login.html");

/* Navigation: eight groups, every old module keeps its address. */
for (const sec of ["Lobby", "Offices", "People & Partners", "Money & Deals",
                   "Legal & Records", "Agents & Crew", "Studio", "Settings"]) {
  check(`nav group "${sec}" exists`, deskJs.includes(`sec: '${sec}'`));
}
const oldHrefs = ["/desk/suzy-chat.html", "/desk/demo-users.html", "/desk/demos.html",
  "/desk/games.html", "/desk/opportunities.html", "/desk/dana-followup.html",
  "/desk/data-builder.html", "/desk/questionnaire-submissions.html",
  "/desk/contractors-admin.html", "/desk/deals.html", "/desk/contacts.html",
  "/desk/projects.html", "/desk/team.html", "/desk/meeting-room.html",
  "/desk/podcast-mixer.html", "/desk/office.html", "/desk/virtual-office.html",
  "/desk/news.html", "/desk/growth.html", "/desk/strategy.html", "/desk/trade.html",
  "/desk/yt-archive.html", "/desk/documents.html", "/desk/zipform.html", "/desk/vault.html"];
for (const href of oldHrefs) check(`module keeps its address ${href}`, deskJs.includes(`href: '${href}'`));

/* Ten offices, each with a page, a Super Admin entry, and numbers. */
const officeIds = [...officesJs.matchAll(/^\s+id: '([a-z-]+)', name:/gm)].map(m => m[1]);
check("exactly ten offices in the directory", officeIds.length === 10, officeIds);
for (const id of officeIds) {
  const page = `desk/offices/${id}.html`;
  check(`${page} exists`, existsSync(join(ROOT, page)));
  if (existsSync(join(ROOT, page))) {
    const html = read(page);
    check(`${page} renders the shared office template`,
      html.includes(`data-office="${id}"`) && html.includes('/desk/offices.js') && html.includes('id="office-root"'));
  }
  check(`nav links the ${id} office`, deskJs.includes(`href: '/desk/offices/${id}.html'`));
}
for (const section of ["Overview", "Super Admin", "Live from the backend",
                       "Decisions waiting for you", "Super Admin audit log",
                       "Documents", "Agents assigned", "Actions", "Links"]) {
  check(`office template carries "${section}"`, officesJs.includes(`<h3>${section}</h3>`));
}
check("Super Admin buttons ask the server first (authorized + audit-logged)",
  officesJs.includes("action: 'office-action'") && officesJs.includes("auth.instruction"));
check("recorded numbers are labeled not live", officesJs.includes("not live"));
check("Boston Pain Clinic office is marked internal only",
  officesJs.includes("strategic partner, not an IEC asset") && officesJs.includes("internal only"));
check("offices state their figures are dated", officesJs.includes("December 23, 2026"));

/* Lobby: needs-you strip, offices grid, today strip, quick actions. */
for (const marker of ['id="lobby-needs"', 'id="lobby-offices"', 'id="today-briefing"',
                      "Quick actions", "New opportunity", "New contact", "Book a call", "Chat with Suzy"]) {
  check(`lobby carries ${marker}`, lobby.includes(marker));
}
check("lobby loads the offices renderer", lobby.includes('/desk/offices.js'));
check("partner portal table left the lobby (it lives in the IEC office)",
  !lobby.includes("Partner Portal — Admin") && officesJs.includes("partners.iecincglobal.com/signin"));

/* Zero placeholder attributes across the Desk and the Lobby. */
function htmlFiles(dir) {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? htmlFiles(join(dir, e.name))
    : e.name.endsWith(".html") ? [join(dir, e.name)] : []);
}
const offenders = [...htmlFiles("desk"), "index.html"]
  .filter(f => read(f).includes("placeholder="));
check("zero placeholder attributes in Desk pages and the Lobby", offenders.length === 0, offenders);

/* Sign-in: password eye, forgot password, and passkey all present. */
check("login carries the password eye", login.includes('id="pwEye"'));
check("login carries forgot password", login.includes("Forgot your password?"));
check("login carries passkey sign-in", login.includes('id="passkeyGo"') && login.includes("passkey"));
check("passkey setup lives in the Suite shell", deskJs.includes("desk-passkey-register-options"));
check("settings page exists with the themes slot",
  existsSync(join(ROOT, "desk/settings.html")) && read("desk/settings.html").includes('id="settings-themes"'));
check("moods relocate to Settings", deskJs.includes("relocateThemes"));

if (failed) { console.error(`\n${failed} failure(s)`); process.exit(1); }
console.log("\nAll suite-rearrange tests passed.");
