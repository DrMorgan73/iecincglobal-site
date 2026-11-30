/* Partner Portal OFFICE EVENT NOTIFICATIONS suite (Nov 30, 2026):
   notifyOffice in api/contractors.js — the office inbox
   (info@iecincglobal.com) learns about portal events as they
   happen, on the same Resend channel as the sign-up notification.

   Covers: registration completed, Contractor Referral Agreement
   signed, CNDA signed, credentials set, and a client registered
   by a partner each send exactly one office email with the
   "IEC Partner Portal — " subject prefix and the event facts;
   the credentials email carries NO password; a Resend failure
   never fails the partner's action.

   fetch is mocked for the Neon HTTPS SQL endpoint (in-memory
   tables) and for Resend. No real database, no network, no real
   email. Run: node scripts/partner-office-notifications.test.mjs
   (exit 1 on failure) */

import crypto from 'node:crypto';

const SECRET = 'test-partner-secret';
const DESK_SECRET = 'test-desk-secret';
process.env.CONTRACTOR_PORTAL_SECRET = SECRET;
process.env.DESK_SESSION_SECRET = DESK_SECRET;
process.env.CONTRACTORS_DATABASE_URL = 'postgres://test:test@neon-sql.test/neondb';
process.env.DEMO_ADMIN_RESEND_API_KEY = 'test-resend-key';

/* ---------------- mocked Neon SQL endpoint ---------------- */
const TABLES = { contractors: new Map(), contractor_referrals: new Map(), client_claims: new Map() };

function neonSql(query, params) {
  const q = query.replace(/\s+/g, ' ').trim();
  if (/^CREATE TABLE IF NOT EXISTS/.test(q)) return { rows: [] };
  if (/^ALTER TABLE/.test(q)) return { rows: [] };
  let m = q.match(/^DELETE FROM (\w+) WHERE (\w+) = \$(\d+)$/);
  if (m) { TABLES[m[1]].delete(params[Number(m[3]) - 1]); return { rows: [] }; }
  m = q.match(/^INSERT INTO (\w+) \(([^)]+)\) VALUES \(([^)]+)\)/);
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

/* ---------------- mocked Resend ---------------- */
let resendMode = 'ok';
const sentEmails = [];
const jsonRes = (status, obj) => ({ ok: status >= 200 && status < 300, status, json: async () => obj, text: async () => JSON.stringify(obj) });
globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (u === 'https://neon-sql.test/sql') {
    const { query, params } = JSON.parse(opts.body);
    return jsonRes(200, neonSql(query, params || []));
  }
  if (u === 'https://api.resend.com/emails') {
    if (resendMode === 'fail') return jsonRes(500, { message: 'boom' });
    sentEmails.push(JSON.parse(opts.body));
    return jsonRes(200, { id: 're_test_123' });
  }
  throw new Error(`unmocked fetch: ${u}`);
};

/* ---------------- modules under test ---------------- */
const mod = await import('../api/contractors.js');
const handler = mod.default;
const storeMod = await import('../api/_contractors-store.js');

function deskCookie(user = 'drmorgan', exp = Math.floor(Date.now() / 1000) + 3600) {
  const sig = crypto.createHmac('sha256', DESK_SECRET).update(`${user}.${exp}`).digest('hex');
  return `desk_session=${user}.${exp}.${sig}`;
}
function partnerCookie(id, exp = Math.floor(Date.now() / 1000) + 3600) {
  const sig = crypto.createHmac('sha256', SECRET).update(`${id}.${exp}`).digest('hex');
  return `contractor_session=${id}.${exp}.${sig}`;
}
async function call(method, action, { body, cookie, query } = {}) {
  const url = '/api/contractors' + (action ? `?action=${action}` : '') + (query ? `&${query}` : '');
  const req = { method, url, headers: cookie === null ? {} : { cookie: cookie ?? '' }, body };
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
const officeMails = () => sentEmails.filter(m => Array.isArray(m.to) && m.to.includes('info@iecincglobal.com'));
const lastOfficeMail = () => officeMails()[officeMails().length - 1] || {};

/* ================= seed one invited partner + mint his link ================= */
console.log('seed partner');
const partnerId = crypto.randomUUID();
const partnerName = 'Nadia Notify';
await storeMod.createContractor({
  id: partnerId, email: 'nadia@notify.test', name: partnerName,
  company: 'Notify Ventures LLC', activationTokenHash: '', source: 'office-invite'
});
let token = null;
{
  const r = await call('POST', 'invite', { cookie: deskCookie(), body: { contractorId: partnerId } });
  check('admin invite mints the activation link', r.statusCode === 200 && r.payload.ok === true, r.payload);
  token = new URL(r.payload.activationUrl).searchParams.get('token');
  check('activation token captured', !!token);
  sentEmails.length = 0; // the invitation email to the partner is not under test here
}

/* ================= 1. registration completed ================= */
console.log('registration completed -> office email');
{
  const r = await call('POST', 'registration', {
    cookie: null,
    body: {
      token, registrationType: 'company', name: partnerName, company: 'Notify Ventures LLC',
      phone: '617-555-0199', addressStreet: '1 Notify Way', addressCity: 'Boston',
      addressState: 'MA', addressZip: '02110', website: ''
    }
  });
  check('registration -> 200 ok', r.statusCode === 200 && r.payload.ok === true, r.payload);
  const mail = lastOfficeMail();
  check('one office email sent', officeMails().length === 1, officeMails().length);
  check('subject carries the portal prefix + event',
    mail.subject === 'IEC Partner Portal — Partner registration completed', mail.subject);
  check('body carries partner name + email',
    String(mail.text || '').includes(partnerName) && String(mail.text || '').includes('nadia@notify.test'), mail.text);
  check('body carries no token', !String(mail.text || '').includes(token));
}

/* ================= 2. agreement signed ================= */
console.log('agreement signed -> office email');
{
  const r = await call('POST', 'accept-agreement', {
    cookie: null, body: { token, accept: true, typedName: partnerName }
  });
  check('accept-agreement -> 200 signed', r.statusCode === 200 && r.payload.agreementStatus === 'signed', r.payload);
  const mail = lastOfficeMail();
  check('office email sent', officeMails().length === 2, officeMails().length);
  check('subject names the agreement event',
    mail.subject === 'IEC Partner Portal — Contractor Referral Agreement signed', mail.subject);
  check('body notes the CNDA still pending',
    String(mail.text || '').includes('CNDA status: pending'), mail.text);
}

/* ================= 3. CNDA signed ================= */
console.log('CNDA signed -> office email');
{
  const r = await call('POST', 'accept-nda', {
    cookie: null, body: { token, accept: true, typedName: partnerName }
  });
  check('accept-nda -> 200 signed', r.statusCode === 200 && r.payload.ndaStatus === 'signed', r.payload);
  const mail = lastOfficeMail();
  check('office email sent', officeMails().length === 3, officeMails().length);
  check('subject names the CNDA event',
    mail.subject === 'IEC Partner Portal — CNDA signed', mail.subject);
  check('body notes both signatures stand',
    String(mail.text || '').includes('both signatures stand'), mail.text);
}

/* ================= 4. credentials set ================= */
console.log('credentials set -> office email (no password in it)');
const PASSWORD = 'correct-horse-battery-42';
{
  const r = await call('POST', 'set-credentials', {
    cookie: null, body: { token, username: 'nadia.notify', password: PASSWORD }
  });
  check('set-credentials -> 200 ok', r.statusCode === 200 && r.payload.ok === true, r.payload);
  const mail = lastOfficeMail();
  check('office email sent', officeMails().length === 4, officeMails().length);
  check('subject names the activation event',
    mail.subject === 'IEC Partner Portal — Partner credentials set — portal activated', mail.subject);
  check('body carries the username', String(mail.text || '').includes('nadia.notify'), mail.text);
  check('body carries NO password', !String(mail.text || '').includes(PASSWORD));
}

/* ================= 5. client registered by the partner ================= */
console.log('client registered -> office email');
{
  await storeMod.updateContractor(partnerId, { status: 'active' });
  const r = await call('POST', 'register-referral', {
    cookie: partnerCookie(partnerId),
    body: {
      businessName: 'Harbor Dental Group', ownerName: 'Olivia Owner',
      ownerEmail: 'olivia@harbordental.test', industry: 'general-business', deskStaffBand: '20-34'
    }
  });
  check('register-referral -> 200 registered', r.statusCode === 200 && r.payload.ok === true, r.payload);
  const mail = lastOfficeMail();
  check('office email sent', officeMails().length === 5, officeMails().length);
  check('subject names the client event',
    mail.subject === 'IEC Partner Portal — New client registered by a partner', mail.subject);
  check('body carries partner + client business',
    String(mail.text || '').includes(partnerName) && String(mail.text || '').includes('Harbor Dental Group'), mail.text);
}

/* ================= 6. mailer failure never fails the action ================= */
console.log('mailer failure -> action still succeeds');
{
  resendMode = 'fail';
  const before = officeMails().length;
  const r = await call('POST', 'register-referral', {
    cookie: partnerCookie(partnerId),
    body: {
      businessName: 'Second Client LLC', ownerName: 'Sam Second',
      ownerEmail: 'sam@secondclient.test', industry: 'general-business', deskStaffBand: '35-75'
    }
  });
  check('register-referral still -> 200 with the mailer down',
    r.statusCode === 200 && r.payload.ok === true, r.payload);
  check('no office email landed (mailer down, honestly)', officeMails().length === before, officeMails().length);
  resendMode = 'ok';
}

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
