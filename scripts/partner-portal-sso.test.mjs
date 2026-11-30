/* Suite SSO test suite (Nov 30, 2026 — DrMorgan's order: one
   gatekeeper password, no sign-in inside the Suite): the Desk
   session alone must open the Partner Portal admin dashboard.

   The bridge under test (api/contractors.js): a valid Desk
   session with NO partner session resolves to IEC's own admin
   account (role 'admin') and nothing else. Checks:
     - Desk cookie only -> GET me 200 with the admin contractor;
     - no cookies -> me 401;
     - a partner session still resolves that partner (not admin),
       and wins when both cookies are present;
     - a Desk cookie never resolves a non-admin partner as me,
       and with NO admin account on record it stays 401;
     - an expired Desk cookie -> 401;
     - the bridged Desk session reaches admin-overview (the
       isPortalAdmin-gated office view) while a partner session
       still gets 403 there;
     - the bridge grants no partner write powers: register-
       referral under a Desk cookie hits the admin account's
       pending-signature gate (403 nda_required), exactly as the
       admin account's own portal sign-in would.

   fetch is mocked for the Neon HTTPS SQL endpoint (in-memory
   tables). No real database, no network.
   Run: node scripts/partner-portal-sso.test.mjs   (exit 1 on failure) */

import crypto from 'node:crypto';

const SECRET = 'test-contractor-secret';
const DESK_SECRET = 'test-desk-secret';
process.env.CONTRACTOR_PORTAL_SECRET = SECRET;
process.env.DESK_SESSION_SECRET = DESK_SECRET;
process.env.CONTRACTORS_DATABASE_URL = 'postgres://test:test@neon-sql.test/iec_questionnaires?sslmode=require';

/* ---------------- mocked Neon SQL endpoint ---------------- */
const TABLES = {
  contractors: new Map(), contractor_referrals: new Map(), client_claims: new Map(),
  contractor_link_holds: new Map(), client_cnda_records: new Map(), contractor_tax_forms: new Map()
};

function neonSql(query, params) {
  const q = query.replace(/\s+/g, ' ').trim();
  if (/^CREATE TABLE IF NOT EXISTS/.test(q)) return { rows: [] };
  if (/^ALTER TABLE/.test(q)) return { rows: [] };
  if (/^DELETE FROM/.test(q)) return { rows: [] };
  let m = q.match(/^INSERT INTO (\w+) \(([^)]+)\) VALUES \(([^)]+)\)/);
  if (m) {
    const [, table, colsRaw, valsRaw] = m;
    const cols = colsRaw.split(',').map(s => s.trim());
    const vals = valsRaw.split(',').map(s => s.trim());
    const row = {};
    cols.forEach((col, i) => {
      const v = vals[i];
      if (v === undefined) return;
      const pm = v.match(/^\$(\d+)$/);
      if (pm) { if (params[Number(pm[1]) - 1] !== undefined) row[col] = params[Number(pm[1]) - 1]; }
      else if (/^'.*'$/.test(v)) row[col] = v.slice(1, -1);
      else if (v === 'now()') row[col] = new Date().toISOString();
    });
    if (row.created_at === undefined) row.created_at = new Date().toISOString();
    TABLES[table].set(row[cols[0]], row);
    return { rows: [] };
  }
  m = q.match(/^SELECT \* FROM (\w+)(?: WHERE (.+?))?(?: ORDER BY .+?)?(?: LIMIT \d+)?$/);
  if (m) {
    const [, table, where] = m;
    let rows = [...TABLES[table].values()];
    if (where) {
      const ors = where.split(' OR ').map(s => s.trim());
      rows = rows.filter(r => ors.some(cond => {
        const cm = cond.match(/^(\w+) = \$(\d+)$/);
        if (cm) return String(r[cm[1]]) === String(params[Number(cm[2]) - 1]);
        return false;
      }));
    }
    return { rows };
  }
  m = q.match(/^SELECT (\w+) FROM (\w+) WHERE (\w+) = \$1$/);
  if (m) {
    const [, col, table, whereCol] = m;
    const rows = [...TABLES[table].values()].filter(r => String(r[whereCol]) === String(params[0]));
    return { rows: rows.map(r => ({ [col]: r[col] })) };
  }
  m = q.match(/^UPDATE (\w+) SET (.+) WHERE (\w+) = \$(\d+) RETURNING \*/);
  if (m) {
    const [, table, setRaw, whereCol, whereIdx] = m;
    const id = params[Number(whereIdx) - 1];
    const row = TABLES[table].get(id);
    if (!row) return { rows: [] };
    setRaw.split(',').forEach(part => {
      const sm = part.trim().match(/^(\w+) = \$(\d+)$/);
      if (sm) row[sm[1]] = params[Number(sm[2]) - 1];
    });
    return { rows: [row] };
  }
  throw new Error(`unmocked SQL: ${q.slice(0, 100)}`);
}

const jsonRes = (status, obj) => ({ ok: status >= 200 && status < 300, status, json: async () => obj, text: async () => JSON.stringify(obj) });
const sentMail = [];
globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (u === 'https://neon-sql.test/sql') {
    const { query, params } = JSON.parse(opts.body);
    return jsonRes(200, neonSql(query, params || []));
  }
  if (u === 'https://api.resend.com/emails') {
    sentMail.push(JSON.parse(opts.body));
    return jsonRes(200, { id: 'email-' + sentMail.length });
  }
  throw new Error(`unmocked fetch: ${u}`);
};

process.env.DEMO_ADMIN_RESEND_API_KEY = 'test-resend-key';

/* ---------------- modules under test ---------------- */
const mod = await import('../api/contractors.js');
const handler = mod.default;
const storeMod = await import('../api/_contractors-store.js');
const authMod = await import('../api/_contractors-auth.js');

function deskCookie(user = 'drmorgan', exp = Math.floor(Date.now() / 1000) + 3600) {
  const sig = crypto.createHmac('sha256', DESK_SECRET).update(`${user}.${exp}`).digest('hex');
  return `desk_session=${user}.${exp}.${sig}`;
}
const partnerCookie = (id, epoch = 0) =>
  authMod.sessionCookieHeader(authMod.mintPartnerSessionToken(id, epoch)).split(';')[0];
async function call(method, action, { body, cookie, query } = {}) {
  const url = '/api/contractors' + (action ? `?action=${action}` : '') + (query ? `&${query}` : '');
  const req = { method, url, headers: cookie === null ? {} : { cookie: cookie ?? '', host: 'partners.iecincglobal.com' }, body };
  const res = {
    statusCode: 0, payload: null, headers: {},
    status(c) { this.statusCode = c; return this; },
    json(o) { this.payload = o; return this; },
    send(b) { this.payload = b; return this; },
    setHeader(k, v) { this.headers[k] = v; return this; },
    end(s) { this.payload = s; }
  };
  await handler(req, res);
  return res;
}

let failures = 0;
function check(name, cond, extra) {
  if (cond) console.log(`  ok — ${name}`);
  else { failures++; console.error(`  FAIL — ${name}${extra ? ' :: ' + JSON.stringify(extra).slice(0, 300) : ''}`); }
}

/* ================= fixtures: one signed active partner, NO admin yet ================= */
console.log('fixtures — a signed active partner (admin account not yet created)');
const partnerId = crypto.randomUUID();
await storeMod.createContractor({
  id: partnerId, email: 'partner-p@example.test', name: 'Partner P', company: 'P Ventures LLC',
  activationTokenHash: '', source: 'office-invite'
});
await storeMod.updateContractor(partnerId, {
  status: 'active', ndaStatus: 'signed', agreementStatus: 'signed',
  activatedAt: new Date().toISOString()
});
const refId = crypto.randomUUID();
await storeMod.createReferral({
  id: refId, contractorId: partnerId, businessName: 'P Client Inc',
  ownerName: 'Pat Owner', ownerEmail: 'pat@pclient.test', industry: 'pharmacy'
});
const { salt: pSalt, hash: pHash } = authMod.hashPassword('partner-p-pass-123');
await storeMod.updateContractor(partnerId, {
  username: 'Partner.P', usernameNormalized: 'partner.p',
  passwordHash: pHash, passwordSalt: pSalt, credentialsSetAt: new Date().toISOString()
});

/* ================= phase 1: no admin account on record ================= */
console.log('no admin account — the Desk cookie alone opens nothing');
{
  const r = await call('GET', 'me', { cookie: deskCookie() });
  check('Desk cookie only, no admin account -> me 401', r.statusCode === 401 && r.payload.ok === false, r.payload);
}
{
  const r = await call('GET', 'me', { cookie: null });
  check('no cookies -> me 401', r.statusCode === 401 && r.payload.ok === false, r.payload);
}
{
  const r = await call('GET', 'me', { cookie: partnerCookie(partnerId) });
  check('partner session -> me 200 as the partner',
    r.statusCode === 200 && r.payload.contractor.id === partnerId && r.payload.contractor.role === 'partner', r.payload);
}

/* ================= the office admin account ================= */
console.log('fixtures — the office admin account (role admin)');
const adminId = crypto.randomUUID();
await storeMod.createContractor({
  id: adminId, email: 'info@iecincglobal.com', name: 'Mohammed Morgan', company: 'IEC, Inc.',
  activationTokenHash: '', source: 'office-admin',
  notes: 'IEC office / admin account — not a referral partner.'
});
await storeMod.updateContractor(adminId, {
  status: 'active', role: 'admin',
  username: 'DrMorgan73', usernameNormalized: 'drmorgan73',
  activatedAt: new Date().toISOString()
});

/* ================= phase 2: the SSO bridge ================= */
console.log('Suite SSO bridge — Desk gatekeeper session opens the portal admin');
{
  const r = await call('GET', 'me', { cookie: deskCookie() });
  check('(a) Desk cookie only -> me 200 with the admin contractor',
    r.statusCode === 200 && r.payload.ok === true
    && r.payload.contractor.id === adminId && r.payload.contractor.role === 'admin', r.payload);
  check('(d) Desk cookie never resolves the non-admin partner',
    r.payload.contractor.id !== partnerId
    && !(r.payload.clients || []).some(c => c.businessName === 'P Client Inc'), r.payload.clients);
}
{
  const r = await call('GET', 'me', { cookie: null });
  check('(b) no cookies -> me 401', r.statusCode === 401 && r.payload.ok === false, r.payload);
}
{
  const r = await call('GET', 'me', { cookie: partnerCookie(partnerId) });
  check('(c) partner session still resolves the partner (not admin)',
    r.statusCode === 200 && r.payload.contractor.id === partnerId && r.payload.contractor.role === 'partner', r.payload);
  check('(c) partner me carries the partner\'s own client',
    (r.payload.clients || []).some(c => c.businessName === 'P Client Inc'), r.payload.clients);
}
{
  const both = `${deskCookie()}; ${partnerCookie(partnerId)}`;
  const r = await call('GET', 'me', { cookie: both });
  check('both cookies -> the partner session wins (me = partner)',
    r.statusCode === 200 && r.payload.contractor.id === partnerId && r.payload.contractor.role === 'partner', r.payload);
}
{
  const expired = deskCookie('drmorgan', Math.floor(Date.now() / 1000) - 60);
  const r = await call('GET', 'me', { cookie: expired });
  check('expired Desk cookie -> me 401', r.statusCode === 401 && r.payload.ok === false, r.payload);
}
{
  const forged = `desk_session=drmorgan.${Math.floor(Date.now() / 1000) + 3600}.${'0'.repeat(64)}`;
  const r = await call('GET', 'me', { cookie: forged });
  check('forged Desk cookie -> me 401', r.statusCode === 401 && r.payload.ok === false, r.payload);
}

/* ================= admin-gated views via the bridge ================= */
console.log('admin-gated views — reachable from the Desk session, closed to partners');
{
  const r = await call('GET', 'admin-overview', { cookie: deskCookie() });
  check('Desk cookie -> admin-overview 200 (isPortalAdmin via bridge)',
    r.statusCode === 200 && r.payload.ok === true, r.payload);
}
{
  const r = await call('GET', 'admin-overview', { cookie: partnerCookie(partnerId) });
  check('partner session -> admin-overview 403 (unchanged)', r.statusCode === 403, r.payload);
}
{
  const r = await call('GET', 'admin-overview', { cookie: null });
  check('no session -> admin-overview 401 (unchanged)', r.statusCode === 401, r.payload);
}
{
  const r = await call('POST', 'register-referral', {
    cookie: deskCookie(),
    body: {
      businessName: 'Bridge Test LLC', ownerName: 'Bo Bridge', ownerEmail: 'bo@bridgetest.test',
      industry: 'pharmacy', deskStaffBand: '20-34'
    }
  });
  check('Desk cookie grants no partner write powers (admin signatures pending -> 403 nda_required)',
    r.statusCode === 403 && r.payload.error === 'nda_required', r.payload);
  const me = await call('GET', 'me', { cookie: partnerCookie(partnerId) });
  check('nothing was registered under the partner either',
    !(me.payload.clients || []).some(c => c.businessName === 'Bridge Test LLC'), me.payload.clients);
}

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
process.exit(failures ? 1 : 0);
