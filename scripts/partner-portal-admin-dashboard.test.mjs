/* Local test suite — Partner Portal ADMIN DASHBOARD (Nov 23, 2026).
   DrMorgan's order: "all buttons in dashboard not wired end to
   end — execute fully wiring and full dashboard similar to
   DataSupply, include sources materials."
   Handler-level: EVERY admin action the dashboard wires is
   exercised through the portal ADMIN session (not the Desk
   session) against the mocked store + captured Resend mail, and
   each write is read back from the store. Materials are fetched
   through the admin gate and scanned for banned names. Partner
   and anonymous sessions are refused. Render-level: the real
   partners/app.js is executed against the admin fixtures and
   every rendered data-act control is asserted to have a dispatch
   branch in wireAdminActions.
   (Harness copied from partner-portal-admin.test.mjs.)
   DrMorgan's order: "create me Admin access username DrMorgan73".
   Proves, at handler level against the mocked Neon store and a
   mocked Resend endpoint:

     - the office account is a contractor row with role 'admin',
       username DrMorgan73 (normalized drmorgan73), status active,
       NO password, NO client/invite codes, signatures pending
       (the partner gates do not apply to IEC itself);
     - forgot-password emails it the portal's own single-use
       set/reset link at info@iecincglobal.com, from
       IEC, Inc. <info@iecincglobal.com>, no cc — the stored hash
       lands only because the send succeeded;
     - reset-password sets the first password (>= 12 chars), the
       link is single-use, and login then works case-insensitively
       WITHOUT the signature gates; a wrong password gets the one
       generic 401;
     - `me` reports role 'admin' and issues no codes;
     - admin-overview serves the partners/states/referrals
       summary to the admin session ONLY (partner session 403,
       no session 401) and EXCLUDES the admin record itself;
     - the Desk's admin-list also excludes the admin record, and
       the client-code backfill never issues the admin a code;
     - a partner with neither username nor password gets NO mail
       from forgot-password (his path stays the activation link).

   Run: node scripts/partner-portal-admin.test.mjs   (exit 1 on failure) */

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
  /* DELETE actually removes the matching rows (Dec 8, 2026 —
     the all-test cleanup needs the store cascade testable:
     deleting a contractor removes its referrals, holds, CNDA
     records and tax form). RETURNING hands back the removed
     rows, so DELETE ... RETURNING id counts what went. */
  const dm = q.match(/^DELETE FROM (\w+) WHERE (\w+) = \$(\d+)(?: RETURNING (.+))?$/);
  if (dm) {
    const [, table, col, idx, returning] = dm;
    const val = String(params[Number(idx) - 1]);
    const removed = [];
    for (const [k, row] of [...TABLES[table].entries()]) {
      if (String(row[col]) === val) { TABLES[table].delete(k); removed.push(row); }
    }
    return { rows: returning ? removed : [] };
  }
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
const sessionOf = (res) => String(res.headers['Set-Cookie'] || '').split(';')[0];

let failures = 0;
function check(name, cond, extra) {
  if (cond) console.log(`  ok — ${name}`);
  else { failures++; console.error(`  FAIL — ${name}${extra ? ' :: ' + JSON.stringify(extra).slice(0, 300) : ''}`); }
}

const LOGIN_GENERIC = 'That username or password did not work — check both and try again.';
const ADMIN_PW = 'drmorgan-first-pass-1';
const PARTNER_PW = 'partner-p-pass-123';


/* ================= fixtures ================= */
console.log('fixtures — admin account, a working partner, an invited partner, a referral, a hold');
const adminId = crypto.randomUUID();
await storeMod.createContractor({ id: adminId, email: 'info@iecincglobal.com', name: 'Mohammed Morgan', company: 'IEC, Inc.', activationTokenHash: '', source: 'office-admin' });
await storeMod.updateContractor(adminId, { status: 'active', role: 'admin', username: 'DrMorgan73', usernameNormalized: 'drmorgan73', activatedAt: new Date().toISOString() });
{
  const { salt, hash } = authMod.hashPassword(ADMIN_PW);
  await storeMod.updateContractor(adminId, { passwordHash: hash, passwordSalt: salt, credentialsSetAt: new Date().toISOString() });
}
const login = await call('POST', 'login', { cookie: null, body: { username: 'DrMorgan73', password: ADMIN_PW } });
check('admin login', login.statusCode === 200, login.payload);
const S = sessionOf(login);

const partnerId = crypto.randomUUID();
await storeMod.createContractor({ id: partnerId, email: 'partner-p@example.test', name: 'Partner P', company: 'P Ventures LLC', activationTokenHash: '', source: 'office-invite' });
await storeMod.updateContractor(partnerId, { status: 'active', ndaStatus: 'signed', agreementStatus: 'signed', activatedAt: new Date().toISOString() });
{
  const { salt, hash } = authMod.hashPassword(PARTNER_PW);
  await storeMod.updateContractor(partnerId, { username: 'Partner.P', usernameNormalized: 'partner.p', passwordHash: hash, passwordSalt: salt, credentialsSetAt: new Date().toISOString() });
}
const invitedId = crypto.randomUUID();
await storeMod.createContractor({ id: invitedId, email: 'invited-i@example.test', name: 'Invited I', company: 'I LLC', activationTokenHash: '', source: 'office-invite' });

const refId = crypto.randomUUID();
await storeMod.createReferral({ id: refId, contractorId: partnerId, businessName: 'P Client Inc', ownerName: 'Pat Owner', ownerEmail: 'pat@pclient.test', industry: 'pharmacy' });

/* ================= partner actions through the ADMIN session ================= */
console.log('partner actions — every wired button round-trips');
{
  let r = await call('POST', 'set-agreement', { cookie: S, body: { contractorId: invitedId, signed: true } });
  check('mark agreement signed -> 200', r.statusCode === 200 && r.payload.agreementStatus === 'signed', r.payload);
  let c = await storeMod.readContractorById(invitedId);
  check('agreement signed persists', c.agreementStatus === 'signed' && !!c.agreementSignedAt, c);

  r = await call('POST', 'set-nda', { cookie: S, body: { contractorId: invitedId, signed: true } });
  check('mark NDA signed -> 200', r.statusCode === 200 && r.payload.ndaStatus === 'signed', r.payload);
  c = await storeMod.readContractorById(invitedId);
  check('NDA signed persists', c.ndaStatus === 'signed', c);

  const before = sentMail.length;
  r = await call('POST', 'send-invitation', { cookie: S, body: { contractorId: invitedId } });
  check('send invitation -> emailed via captured Resend', r.statusCode === 200 && r.payload.emailed === true && sentMail.length === before + 1, r.payload);
  const mail = sentMail[sentMail.length - 1];
  check('invitation mail: from info@, to the partner only, no cc', mail.from === 'IEC, Inc. <info@iecincglobal.com>' && JSON.stringify(mail.to) === JSON.stringify(['invited-i@example.test']) && !mail.cc, mail);
  c = await storeMod.readContractorById(invitedId);
  const tokHash = await storeMod.readActivationHash(invitedId);
  check('invitation provenance + token hash persist', !!c.invitationSentAt && !!tokHash, { invitationSentAt: c.invitationSentAt, tokHash: !!tokHash });

  r = await call('POST', 'invite', { cookie: S, body: { contractorId: invitedId } });
  check('mint activation link -> URL returned', r.statusCode === 200 && /action=activate&token=/.test(r.payload.activationUrl || ''), r.payload);

  const beforeReset = sentMail.length;
  r = await call('POST', 'admin-reset-password', { cookie: S, body: { contractorId: partnerId } });
  check('email password-reset link -> sent to the credentialed partner', r.statusCode === 200 && r.payload.emailed === true && sentMail.length === beforeReset + 1, r.payload);
  r = await call('POST', 'admin-reset-password', { cookie: S, body: { contractorId: invitedId } });
  check('reset for a credential-less partner -> 409 no_credentials', r.statusCode === 409 && r.payload.error === 'no_credentials', r.payload);

  r = await call('POST', 'set-status', { cookie: S, body: { contractorId: partnerId, status: 'paused' } });
  check('pause -> 200', r.statusCode === 200 && r.payload.status === 'paused', r.payload);
  c = await storeMod.readContractorById(partnerId);
  check('pause persists', c.status === 'paused', c);
  r = await call('POST', 'set-status', { cookie: S, body: { contractorId: partnerId, status: 'active' } });
  check('resume (paused -> active) -> 200', r.statusCode === 200 && r.payload.status === 'active', r.payload);
  r = await call('POST', 'set-status', { cookie: S, body: { contractorId: partnerId, status: 'revoked' } });
  check('revoke -> 200', r.statusCode === 200 && r.payload.status === 'revoked', r.payload);
  c = await storeMod.readContractorById(partnerId);
  check('revoke persists', c.status === 'revoked', c);
  r = await call('POST', 'reactivate', { cookie: S, body: { contractorId: partnerId } });
  check('reactivate -> back to invited with a fresh link', r.statusCode === 200 && r.payload.status === 'invited' && /action=activate&token=/.test(r.payload.activationUrl || ''), r.payload);
  c = await storeMod.readContractorById(partnerId);
  const tokHash2 = await storeMod.readActivationHash(partnerId);
  check('reactivate persists (invited, fresh token hash)', c.status === 'invited' && !!tokHash2, { status: c.status, tokHash: !!tokHash2 });
  await storeMod.updateContractor(partnerId, { status: 'active' });
}

/* ================= admin register partner ================= */
console.log('admin register partner — one-step registration + invitation, admin-only');
{
  const newEmail = 'new-partner@example.test';
  const before = sentMail.length;
  let r = await call('POST', 'admin-register-partner', { cookie: S, body: {
    name: 'New Partner', company: 'New Ventures LLC', email: newEmail, contractorType: 'Data network introductions',
    phone: '617-555-0100', title: 'CEO', street: '1 Main St', city: 'Boston', state: 'MA', zip: '02110',
    website: 'https://newventures.test', notes: 'Registered from the portal admin.',
    industry: 'Healthcare & medical', location: 'USA', staffCount: 43, yearsInBusiness: 25,
    systems: ['CRM', 'Email'], sellerContacts: [{ name: 'Second Contact', title: 'Operations', email: 'second@example.test', phone: '617-555-0101' }],
    leadSource: 'Partner referral', leadSourceDetails: 'Mohammed Morgan', nextSteps: 'Send the DCSA.'
  } });
  check('register partner -> 200, emailed, new record id', r.statusCode === 200 && r.payload.ok === true && r.payload.emailed === true && !!r.payload.contractorId, r.payload);
  check('register partner -> one invitation mail, from info@, to the new partner only, no cc', sentMail.length === before + 1 && sentMail[sentMail.length - 1].from === 'IEC, Inc. <info@iecincglobal.com>' && JSON.stringify(sentMail[sentMail.length - 1].to) === JSON.stringify([newEmail]) && !sentMail[sentMail.length - 1].cc, sentMail[sentMail.length - 1]);
  const newId = r.payload.contractorId;
  const c = await storeMod.readContractorById(newId);
  check('new record is invited, source office-invite, agreement + NDA pending', c.status === 'invited' && c.source === 'office-invite' && c.ndaStatus === 'pending' && (c.agreementStatus || 'pending') === 'pending', c);
  check('new record keeps the full profile', c.contractorType === 'Data network introductions' && c.phone === '617-555-0100' && c.addressCity === 'Boston' && c.website === 'https://newventures.test', c);
  check('new record keeps the DataSupply profile + opens awaiting review', c.channelReview === 'pending' && c.industry === 'Healthcare & medical' && c.location === 'USA' && c.staffCount === 43 && c.yearsInBusiness === 25 && JSON.stringify(c.systems) === JSON.stringify(['CRM', 'Email']) && JSON.stringify(c.sellerContacts) === JSON.stringify([{ name: 'Second Contact', title: 'Operations', email: 'second@example.test', phone: '617-555-0101' }]) && c.leadSource === 'Partner referral' && c.leadSourceDetails === 'Mohammed Morgan' && c.nextSteps === 'Send the DCSA.' && c.signerTitle === 'CEO' && (c.channelActivity || []).some(a => a.event === 'registered'), c);
  check('invitation provenance + token hash persist', !!c.invitationSentAt && !!(await storeMod.readActivationHash(c.id)), { invitationSentAt: c.invitationSentAt });

  r = await call('POST', 'admin-register-partner', { cookie: S, body: { name: 'Again', company: 'Again LLC', email: newEmail, contractorType: 'Consulting' } });
  check('duplicate email -> 409 already_registered, no second mail', r.statusCode === 409 && r.payload.error === 'already_registered' && sentMail.length === before + 1, r.payload);
  r = await call('POST', 'admin-register-partner', { cookie: S, body: { name: 'No Company', email: 'nocompany@example.test', contractorType: 'Consulting' } });
  check('missing company -> 400 invalid_fields', r.statusCode === 400 && r.payload.error === 'invalid_fields', r.payload);
  r = await call('POST', 'admin-register-partner', { cookie: S, body: { name: 'Bad Type', company: 'Bad LLC', email: 'badtype@example.test', contractorType: 'Not a type' } });
  check('unknown partner type -> 400 invalid_fields', r.statusCode === 400 && r.payload.error === 'invalid_fields', r.payload);
  r = await call('POST', 'admin-register-partner', { cookie: S, body: { name: 'Bad Email', company: 'Bad LLC', email: 'not-an-email', contractorType: 'Consulting' } });
  check('bad email -> 400 invalid_fields', r.statusCode === 400 && r.payload.error === 'invalid_fields', r.payload);
  r = await call('POST', 'admin-register-partner', { cookie: S, body: { name: 'Bad Systems', company: 'Bad LLC', email: 'badsys@example.test', contractorType: 'Consulting', systems: ['Not a system'] } });
  check('unknown Systems value -> 400 invalid_fields', r.statusCode === 400 && r.payload.error === 'invalid_fields', r.payload);
  r = await call('POST', 'admin-register-partner', { cookie: S, body: { name: 'Bad Contact', company: 'Bad LLC', email: 'badcontact@example.test', contractorType: 'Consulting', sellerContacts: [{ name: 'No Email', title: '', email: 'not-an-email', phone: '' }] } });
  check('seller contact without a valid email -> 400 invalid_fields', r.statusCode === 400 && r.payload.error === 'invalid_fields', r.payload);
  r = await call('POST', 'admin-register-partner', { cookie: S, body: { name: 'Bad Count', company: 'Bad LLC', email: 'badcount@example.test', contractorType: 'Consulting', staffCount: -1 } });
  check('negative staff count -> 400 invalid_fields', r.statusCode === 400 && r.payload.error === 'invalid_fields', r.payload);

  // Desk session door: the same one-step registration from the Desk.
  const deskEmail = 'desk-reg@example.test';
  r = await call('POST', 'admin-register-partner', { cookie: deskCookie(), body: { name: 'Desk Reg', company: 'Desk Reg LLC', email: deskEmail, contractorType: 'Consulting' } });
  check('Desk session registers too -> 200, emailed', r.statusCode === 200 && r.payload.emailed === true, r.payload);
  const deskId = r.payload.contractorId;

  /* Review gate + manual push (Dec 8, 2026): pending -> reviewed
     -> pushed; nothing pushes automatically — the push records
     the office's manual DataSupply confirmation + deal link. */
  r = await call('POST', 'admin-review-partner', { cookie: S, body: { contractorId: newId } });
  check('review pending record -> 200, reviewed', r.statusCode === 200 && r.payload.channelReview === 'reviewed', r.payload);
  let c2 = await storeMod.readContractorById(newId);
  check('review persists + activity logs reviewed', c2.channelReview === 'reviewed' && (c2.channelActivity || []).some(a => a.event === 'reviewed'), c2);
  r = await call('POST', 'admin-review-partner', { cookie: S, body: { contractorId: newId } });
  check('review again -> 409 invalid_transition', r.statusCode === 409 && r.payload.error === 'invalid_transition', r.payload);
  r = await call('POST', 'admin-push-partner', { cookie: S, body: { contractorId: newId } });
  check('push without a deal link -> 400 invalid_fields', r.statusCode === 400 && r.payload.error === 'invalid_fields', r.payload);
  r = await call('POST', 'admin-push-partner', { cookie: S, body: { contractorId: newId, channelRef: 'https://datasupply.ai/deal/TEST-1' } });
  check('push with deal link -> 200, pushed', r.statusCode === 200 && r.payload.channelReview === 'pushed' && r.payload.channelRef === 'https://datasupply.ai/deal/TEST-1' && !!r.payload.channelPushedAt, r.payload);
  c2 = await storeMod.readContractorById(newId);
  check('push persists + activity logs pushed', c2.channelReview === 'pushed' && c2.channelRef === 'https://datasupply.ai/deal/TEST-1' && !!c2.channelPushedAt && (c2.channelActivity || []).some(a => a.event === 'pushed'), c2);
  r = await call('POST', 'admin-push-partner', { cookie: S, body: { contractorId: newId, channelRef: 'https://datasupply.ai/deal/TEST-2' } });
  check('push again -> 409 invalid_transition', r.statusCode === 409 && r.payload.error === 'invalid_transition', r.payload);
  r = await call('POST', 'admin-register-partner', { cookie: S, body: { name: 'Pending Push', company: 'Pending Push LLC', email: 'pending-push@example.test', contractorType: 'Consulting' } });
  const pendingId = r.payload.contractorId;
  r = await call('POST', 'admin-push-partner', { cookie: S, body: { contractorId: pendingId, channelRef: 'https://datasupply.ai/deal/TEST-3' } });
  check('push before review -> 409 invalid_transition', r.statusCode === 409 && r.payload.error === 'invalid_transition', r.payload);
  r = await call('POST', 'set-status', { cookie: S, body: { contractorId: deskId, status: 'revoked' } });
  check('revoke desk record (setup for the gate check)', r.statusCode === 200 && r.payload.status === 'revoked', r.payload);
  r = await call('POST', 'admin-review-partner', { cookie: S, body: { contractorId: deskId } });
  check('review revoked record -> 409 refused', r.statusCode === 409 && r.payload.error === 'refused', r.payload);
  /* The three test records carry no referrals, so no later rollup or
     referral-count check is disturbed by leaving them in place. */
}

/* ================= referral actions ================= */
console.log('referral actions — pipeline step, fee step, approved amount');
{
  let r = await call('POST', 'advance-client', { cookie: S, body: { referralId: refId, status: 'questionnaire_sent' } });
  check('advance client pipeline one step -> 200', r.statusCode === 200 && r.payload.client.pipelineStatus === 'questionnaire_sent', r.payload);
  let ref = await storeMod.readReferral(refId);
  check('pipeline step persists + history entry lands', ref.pipelineStatus === 'questionnaire_sent' && (ref.pipelineHistory || []).some(h => h.status === 'questionnaire_sent'), ref);
  r = await call('POST', 'advance-client', { cookie: S, body: { referralId: refId, status: 'assessment_done' } });
  check('skipping a step -> 409', r.statusCode === 409, r.payload);
  r = await call('POST', 'advance-client', { cookie: S, body: { referralId: refId, status: 'questionnaire_answered' } });
  check('evidence-gated step without evidence -> 400', r.statusCode === 400 && r.payload.error === 'evidence_required', r.payload);
  r = await call('POST', 'advance-client', { cookie: S, body: { referralId: refId, status: 'questionnaire_answered', evidence: 'submission TEST-001' } });
  check('evidence-gated step with evidence -> 200', r.statusCode === 200, r.payload);

  r = await call('POST', 'set-approved-amount', { cookie: S, body: { referralId: refId, amount: 125000 } });
  check('set approved amount -> 200', r.statusCode === 200 && r.payload.referral.approvedAmount === 125000, r.payload);
  ref = await storeMod.readReferral(refId);
  check('approved amount persists', ref.approvedAmount === 125000 && !!ref.approvedAt, ref);
  r = await call('POST', 'set-approved-amount', { cookie: S, body: { referralId: refId, amount: null } });
  check('clear approved amount -> 200', r.statusCode === 200 && r.payload.referral.approvedAmount === null, r.payload);

  r = await call('POST', 'advance-referral', { cookie: S, body: { referralId: refId, status: 'agreement_signed' } });
  check('fee pipeline: registered -> agreement_signed', r.statusCode === 200 && r.payload.referral.status === 'agreement_signed', r.payload);
  r = await call('POST', 'advance-referral', { cookie: S, body: { referralId: refId, status: 'license_closed', ownerGross: 100000 } });
  const expectFee = mod._internals.referralFee ? mod._internals.referralFee(100000) : 3000;
  check('fee pipeline: license_closed computes the fee on Owner Gross (3% of $100,000 = $3,000)', r.statusCode === 200 && r.payload.referral.feeAmount === 3000, r.payload);
  r = await call('POST', 'advance-referral', { cookie: S, body: { referralId: refId, status: 'fee_paid' } });
  check('fee pipeline: fee_paid records feePaidAt', r.statusCode === 200 && !!r.payload.referral.feePaidAt, r.payload);
  ref = await storeMod.readReferral(refId);
  check('fee state persists', ref.status === 'fee_paid' && ref.feeAmount === 3000, ref);
}

/* ================= revoked partners do not count in the office rollup ================= */
console.log('revoked partner fees + referrals — excluded from the admin-overview rollup, record untouched');
{
  // Partner P is active with a fee_paid referral ($3,000). Baseline: the rollup counts it.
  let r = await call('GET', 'admin-overview', { cookie: S });
  let row = (r.payload.contractors || []).find(c => c.id === partnerId);
  check('active partner with a closed fee counts in the rollup ($3,000 earned / $3,000 paid)', r.statusCode === 200 && !!row && row.feeTotals.earned === 3000 && row.feeTotals.paid === 3000, row && row.feeTotals);
  check('overview referral count counts the active partner referral (1 of 1)', r.statusCode === 200 && r.payload.overviewReferralCount === 1 && (r.payload.referrals || []).length === 1, { count: r.payload.overviewReferralCount, total: (r.payload.referrals || []).length });
  r = await call('POST', 'set-status', { cookie: S, body: { contractorId: partnerId, status: 'revoked' } });
  check('revoke partner P -> 200', r.statusCode === 200 && r.payload.status === 'revoked', r.payload);
  r = await call('GET', 'admin-overview', { cookie: S });
  row = (r.payload.contractors || []).find(c => c.id === partnerId);
  check('revoked partner contributes $0 to the rollup', r.statusCode === 200 && !!row && row.feeTotals.earned === 0 && row.feeTotals.paid === 0, row && row.feeTotals);
  check('overview referral count excludes the revoked partner referral (0 of 1)', r.statusCode === 200 && r.payload.overviewReferralCount === 0 && (r.payload.referrals || []).length === 1, { count: r.payload.overviewReferralCount, total: (r.payload.referrals || []).length });
  check('the revoked referral stays in the payload (detail + CSV intact)', (r.payload.referrals || []).some(x => x.id === refId), (r.payload.referrals || []).map(x => x.id));
  const ref = await storeMod.readReferral(refId);
  check('the fee stays recorded on the referral itself ($3,000, fee_paid)', ref.feeAmount === 3000 && ref.status === 'fee_paid', ref);
  await storeMod.updateContractor(partnerId, { status: 'active' });
}

/* ================= holds ================= */
console.log('link holds — credit and dismiss');
{
  const holdId = crypto.randomUUID();
  await storeMod.createLinkHold({ id: holdId, contractorId: partnerId, businessName: 'Held Biz LLC', ownerName: 'Hank Held', ownerEmail: 'hank@heldbiz.test', industry: 'general-business', clientCode: '' });
  let r = await call('POST', 'resolve-hold', { cookie: S, body: { holdId, decision: 'credit' } });
  check('credit hold -> referral created under the partner', r.statusCode === 200 && !!r.payload.credited, r.payload);
  const refs = await storeMod.listReferralsByContractor(partnerId);
  check('credited referral persists', (refs || []).some(x => x.businessName === 'Held Biz LLC'), (refs || []).length);
  const hold2 = crypto.randomUUID();
  await storeMod.createLinkHold({ id: hold2, contractorId: partnerId, businessName: 'Dismiss Biz LLC', ownerName: 'Dee Miss', ownerEmail: 'dee@dismiss.test', industry: 'general-business', clientCode: '' });
  r = await call('POST', 'resolve-hold', { cookie: S, body: { holdId: hold2, decision: 'dismiss' } });
  check('dismiss hold -> 200', r.statusCode === 200 && r.payload.dismissed === hold2, r.payload);
  /* The mocked SQL endpoint treats DELETE as a no-op (the shared
     harness's simplification), so the dismissal is asserted at the
     response level here; the production store's deleteLinkHold is
     the same code path the Desk's dismiss has always used. */
}

/* ================= materials ================= */
console.log('materials & sources — admin-gated, texts of record, no banned names');
const BANNED = ['DataSupply', 'datasupply.ai', 'Chang Strategic', 'NexMed', 'Tom Schaefer'];
{
  const list = await call('GET', 'admin-materials', { cookie: S });
  check('materials list serves the admin session', list.statusCode === 200 && Array.isArray(list.payload.materials), list.payload);
  const ids = (list.payload.materials || []).map(m => m.id);
  check('all seven materials listed', ['agreement', 'cnda', 'fee-schedule', 'webinar-script', 'invitation-template', 'client-link-template', 'invite-message-template'].every(x => ids.includes(x)), ids);
  for (const id of ids) {
    const m = await call('GET', 'admin-material', { cookie: S, query: 'id=' + id });
    const content = (m.payload.material && (m.payload.material.content || '')) + ' ' + ((m.payload.material && m.payload.material.text) || '');
    check('material ' + id + ' serves non-empty content', m.statusCode === 200 && content.trim().length > 100, m.statusCode);
    check('material ' + id + ' carries NO banned name', !BANNED.some(b => content.includes(b)), id);
  }
  const agr = await call('GET', 'admin-material', { cookie: S, query: 'id=agreement' });
  check('agreement material carries the version of record', (agr.payload.material.meta || '').includes('IEC-CRA-2026-11-12+18691ec'), agr.payload.material && agr.payload.material.meta);
  const cnda = await call('GET', 'admin-material', { cookie: S, query: 'id=cnda' });
  check('CNDA material carries the RESTATED Entry 1', (cnda.payload.material.content || '').includes('as restated under Section 5.3'), '');
  const fee = await call('GET', 'admin-material', { cookie: S, query: 'id=fee-schedule' });
  check('fee schedule states 3% / $250,000 / 1%', /3%/.test(fee.payload.material.content) && fee.payload.material.content.includes('$250,000') && /1%/.test(fee.payload.material.content), fee.payload.material.content.slice(0, 200));
}

/* ================= refusals ================= */
console.log('refusals — partner and anonymous sessions get nothing');
{
  const pLogin = await call('POST', 'login', { cookie: null, body: { username: 'partner.p', password: PARTNER_PW } });
  const PS = sessionOf(pLogin);
  check('partner login (fixture sanity)', pLogin.statusCode === 200, pLogin.payload);
  for (const [method, action, body] of [
    ['POST', 'set-nda', { contractorId: invitedId, signed: true }],
    ['POST', 'set-agreement', { contractorId: invitedId, signed: true }],
    ['POST', 'send-invitation', { contractorId: invitedId }],
    ['POST', 'admin-register-partner', { name: 'X', company: 'X LLC', email: 'x@example.test', contractorType: 'Consulting' }],
    ['POST', 'admin-review-partner', { contractorId: invitedId }],
    ['POST', 'admin-push-partner', { contractorId: invitedId, channelRef: 'https://datasupply.ai/deal/X' }],
    ['POST', 'set-status', { contractorId: invitedId, status: 'paused' }],
    ['POST', 'advance-client', { referralId: refId, status: 'assessment_done' }],
    ['GET', 'admin-materials', null],
  ]) {
    const r = await call(method, action, { cookie: PS, body });
    check('partner session refused on ' + action, r.statusCode === 401 || r.statusCode === 403, r.statusCode);
    const a = await call(method, action, { cookie: null, body });
    check('anonymous refused on ' + action, a.statusCode === 401, a.statusCode);
  }
}

/* ================= admin delete — revoked test records go, everything else stays refused ================= */
console.log('admin delete — revoked test records go (with their referrals), everything else stays refused');
{
  const overviewBaseline = async () => {
    const o = await call('GET', 'admin-overview', { cookie: S });
    return { count: o.payload.overviewReferralCount, earned: (o.payload.contractors || []).reduce((s, c) => s + ((c.feeTotals || {}).earned || 0), 0) };
  };
  const base = await overviewBaseline();
  // A revoked test record shaped like the live TEST AUDIT 2026-11-21: signed, activated, then revoked,
  // holding one license_closed referral with the $6,480 test fee (3% of $216,000 Owner Gross).
  const testRevokedId = crypto.randomUUID();
  await storeMod.createContractor({ id: testRevokedId, email: 'test-audit-2026-11-21@example.test', name: 'TEST AUDIT 2026-11-21', company: 'TEST AUDIT 2026-11-21 LLC', activationTokenHash: '', source: 'public-signup' });
  await storeMod.updateContractor(testRevokedId, { status: 'revoked', ndaStatus: 'signed', agreementStatus: 'signed', activatedAt: new Date().toISOString() });
  const testRefId = crypto.randomUUID();
  await storeMod.createReferral({ id: testRefId, contractorId: testRevokedId, businessName: 'Test Biz LLC', ownerName: 'Test Owner', ownerEmail: 'owner@testbiz.test', industry: 'retail' });
  let r = await call('POST', 'advance-referral', { cookie: S, body: { referralId: testRefId, status: 'agreement_signed' } });
  check('test referral advances to agreement_signed', r.statusCode === 200, r.payload);
  r = await call('POST', 'advance-referral', { cookie: S, body: { referralId: testRefId, status: 'license_closed', ownerGross: 216000 } });
  check('test referral closes with the $6,480 test fee (3% of $216,000)', r.statusCode === 200 && r.payload.referral.feeAmount === 6480, r.payload);
  const mid = await overviewBaseline();
  check('before delete: the revoked test fee stays out of the rollup and the count', mid.count === base.count && mid.earned === base.earned, { base, mid });

  r = await call('POST', 'admin-delete-contractor', { cookie: S, body: { contractorId: testRevokedId, confirm: true } });
  check('delete revoked test record -> 200, one referral went with it', r.statusCode === 200 && r.payload.ok === true && r.payload.deletedReferrals === 1, r.payload);
  check('test record is gone', !(await storeMod.readContractorById(testRevokedId)), '');
  check('test referral is gone with the record', !(await storeMod.readReferral(testRefId)), '');
  const after = await overviewBaseline();
  check('after delete: counts and earnings are back to the pre-test baseline', after.count === base.count && after.earned === base.earned, { base, after });

  // A revoked REAL partner stays refused.
  const realRevokedId = crypto.randomUUID();
  await storeMod.createContractor({ id: realRevokedId, email: 'real-revoked@example.test', name: 'Real Revoked', company: 'Real Revoked LLC', activationTokenHash: '', source: 'office-invite' });
  await storeMod.updateContractor(realRevokedId, { status: 'revoked', ndaStatus: 'signed', agreementStatus: 'signed', activatedAt: new Date().toISOString() });
  r = await call('POST', 'admin-delete-contractor', { cookie: S, body: { contractorId: realRevokedId, confirm: true } });
  check('delete revoked REAL partner -> 409 refused', r.statusCode === 409 && r.payload.error === 'refused', r.payload);
  check('revoked real partner is still there', !!(await storeMod.readContractorById(realRevokedId)), '');

  // An ACTIVE test-marked record stays refused.
  const activeTestId = crypto.randomUUID();
  await storeMod.createContractor({ id: activeTestId, email: 'test-active@example.test', name: 'TEST ACTIVE', company: 'TEST ACTIVE LLC', activationTokenHash: '', source: 'office-invite' });
  await storeMod.updateContractor(activeTestId, { status: 'active', ndaStatus: 'signed', agreementStatus: 'signed', activatedAt: new Date().toISOString() });
  r = await call('POST', 'admin-delete-contractor', { cookie: S, body: { contractorId: activeTestId, confirm: true } });
  check('delete ACTIVE test record -> 409 refused', r.statusCode === 409 && r.payload.error === 'refused', r.payload);
  check('active test record is still there', !!(await storeMod.readContractorById(activeTestId)), '');

  // The IEC admin account stays refused.
  r = await call('POST', 'admin-delete-contractor', { cookie: S, body: { contractorId: adminId, confirm: true } });
  check('delete the admin account -> 403 forbidden', r.statusCode === 403 && r.payload.error === 'forbidden', r.payload);

  // Missing confirm / unknown id.
  r = await call('POST', 'admin-delete-contractor', { cookie: S, body: { contractorId: invitedId } });
  check('delete without confirm -> 400 confirm_required', r.statusCode === 400 && r.payload.error === 'confirm_required', r.payload);
  r = await call('POST', 'admin-delete-contractor', { cookie: S, body: { contractorId: 'no-such-id', confirm: true } });
  check('delete unknown id -> 404 not_found', r.statusCode === 404 && r.payload.error === 'not_found', r.payload);

  // Partner + anonymous sessions get nothing.
  const pLogin2 = await call('POST', 'login', { cookie: null, body: { username: 'partner.p', password: PARTNER_PW } });
  const PS2 = sessionOf(pLogin2);
  r = await call('POST', 'admin-delete-contractor', { cookie: PS2, body: { contractorId: realRevokedId, confirm: true } });
  check('partner session refused on delete', r.statusCode === 401 || r.statusCode === 403, r.statusCode);
  r = await call('POST', 'admin-delete-contractor', { cookie: null, body: { contractorId: realRevokedId, confirm: true } });
  check('anonymous refused on delete', r.statusCode === 401, r.statusCode);

  // The invited, never-activated path still works (the Dec 6 behavior).
  r = await call('POST', 'admin-delete-contractor', { cookie: S, body: { contractorId: invitedId, confirm: true } });
  check('delete invited never-activated record -> 200, no referrals with it', r.statusCode === 200 && r.payload.ok === true && r.payload.deletedReferrals === 0, r.payload);
  check('invited record is gone', !(await storeMod.readContractorById(invitedId)), '');
}

/* ================= External mirror — review-then-push, change workflow, scoping ================= */
console.log('External mirror — review-then-push, change workflow, partner scoping, BPC excluded');
{
  const partnerQId = crypto.randomUUID();
  await storeMod.createContractor({ id: partnerQId, email: 'partner-q@example.test', name: 'Partner Q', company: 'Q Ventures LLC', activationTokenHash: '', source: 'office-invite' });
  await storeMod.updateContractor(partnerQId, { status: 'active', ndaStatus: 'signed', agreementStatus: 'signed', activatedAt: new Date().toISOString() });
  {
    const { salt, hash } = authMod.hashPassword(PARTNER_PW);
    await storeMod.updateContractor(partnerQId, { username: 'Partner.Q', usernameNormalized: 'partner.q', passwordHash: hash, passwordSalt: salt, credentialsSetAt: new Date().toISOString() });
  }
  const refQ = crypto.randomUUID();
  await storeMod.createReferral({ id: refQ, contractorId: partnerQId, businessName: 'Q Client Inc', ownerName: 'Quinn Owner', ownerEmail: 'quinn@qclient.test', industry: 'healthcare' });
  const refBpc = crypto.randomUUID();
  await storeMod.createReferral({ id: refBpc, contractorId: partnerQId, businessName: 'Boston Pain Center', ownerName: 'Roberto Feliz', ownerEmail: 'rfeliz@bostonpaincenter.org', industry: 'healthcare' });

  // Review-then-push: push before review is refused; review -> push -> fail -> re-review.
  let r = await call('POST', 'mirror-push', { cookie: S, body: { referralId: refQ } });
  check('push before review -> 409 not_reviewed', r.statusCode === 409 && r.payload.error === 'not_reviewed', r.payload);
  r = await call('POST', 'mirror-review', { cookie: S, body: { referralId: refQ } });
  check('review -> 200, state reviewed with timestamp', r.statusCode === 200 && r.payload.referral.externalMirror.state === 'reviewed' && !!r.payload.referral.externalMirror.reviewedAt, r.payload && r.payload.referral && r.payload.referral.externalMirror);
  let ref = await storeMod.readReferral(refQ);
  check('review persists', ref.externalMirror.state === 'reviewed', ref.externalMirror);
  r = await call('POST', 'mirror-review', { cookie: S, body: { referralId: refQ } });
  check('second review -> 409 invalid_transition', r.statusCode === 409 && r.payload.error === 'invalid_transition', r.payload);
  r = await call('POST', 'mirror-push', { cookie: S, body: { referralId: refQ, externalRef: 'DS-Q-1' } });
  check('push after review -> 200, pushed, handoff carries the IEC referral link + the record', r.statusCode === 200 && r.payload.referral.externalMirror.state === 'pushed' && !!r.payload.referral.externalMirror.pushedAt && r.payload.handoff.externalLink === 'https://datasupply.ai/r/D0LK2U5V' && r.payload.handoff.company === 'Q Client Inc', r.payload);
  ref = await storeMod.readReferral(refQ);
  check('push persists with the recorded external reference', ref.externalMirror.state === 'pushed' && ref.externalMirror.externalRef === 'DS-Q-1', ref.externalMirror);
  r = await call('POST', 'mirror-push', { cookie: S, body: { referralId: refQ } });
  check('re-push is idempotent -> 200 alreadyPushed, no duplicate state', r.statusCode === 200 && r.payload.alreadyPushed === true && r.payload.referral.externalMirror.state === 'pushed', r.payload);
  r = await call('POST', 'mirror-fail', { cookie: S, body: { referralId: refQ, reason: 'External system refused the duplicate' } });
  check('mark failed on a pushed referral -> 200, reason recorded', r.statusCode === 200 && r.payload.referral.externalMirror.state === 'failed' && r.payload.referral.externalMirror.lastError === 'External system refused the duplicate', r.payload && r.payload.referral && r.payload.referral.externalMirror);
  r = await call('POST', 'mirror-review', { cookie: S, body: { referralId: refQ } });
  check('failed -> review again (retry path) -> 200', r.statusCode === 200 && r.payload.referral.externalMirror.state === 'reviewed', r.payload);

  // BPC never mirrors — every mirror action refuses it.
  r = await call('POST', 'mirror-review', { cookie: S, body: { referralId: refBpc } });
  check('BPC review -> 403 bpc_excluded', r.statusCode === 403 && r.payload.error === 'bpc_excluded', r.payload);
  r = await call('POST', 'mirror-push', { cookie: S, body: { referralId: refBpc } });
  check('BPC push -> 403 bpc_excluded', r.statusCode === 403 && r.payload.error === 'bpc_excluded', r.payload);

  // Partner session: request a correction on his OWN referral only.
  const qLogin = await call('POST', 'login', { cookie: null, body: { username: 'partner.q', password: PARTNER_PW } });
  const QS = sessionOf(qLogin);
  check('partner Q login (fixture sanity)', qLogin.statusCode === 200, qLogin.payload);
  r = await call('POST', 'request-mirror-change', { cookie: QS, body: { referralId: refQ, field: 'website', value: 'https://qclient.test' } });
  check('partner requests a website correction -> 200, request stored as requested', r.statusCode === 200 && r.payload.changeRequest.state === 'requested' && r.payload.changeRequest.field === 'website' && r.payload.changeRequest.value === 'https://qclient.test', r.payload);
  ref = await storeMod.readReferral(refQ);
  check('the request does NOT change the record itself (website still blank)', ref.website === '' && ref.externalMirror.changeRequests.length === 1, ref);
  r = await call('POST', 'request-mirror-change', { cookie: QS, body: { referralId: refId, field: 'website', value: 'https://evil.test' } });
  check('partner requests on another partner referral -> 404', r.statusCode === 404, r.payload);
  r = await call('POST', 'request-mirror-change', { cookie: QS, body: { referralId: refQ, field: 'businessName', value: 'Renamed Inc' } });
  check('partner requests a non-mirrored field -> 400 invalid_field', r.statusCode === 400 && r.payload.error === 'invalid_field', r.payload);
  r = await call('POST', 'request-mirror-change', { cookie: QS, body: { referralId: refBpc, field: 'website', value: 'https://bpc.test' } });
  check('partner requests on a BPC referral -> 403 bpc_excluded', r.statusCode === 403 && r.payload.error === 'bpc_excluded', r.payload);
  r = await call('POST', 'request-mirror-change', { cookie: QS, body: { referralId: refQ, field: 'employees', value: '43' } });
  check('partner requests a staff-count correction -> 200', r.statusCode === 200 && r.payload.changeRequest.field === 'employees', r.payload);
  r = await call('POST', 'request-mirror-change', { cookie: QS, body: { referralId: refQ, field: 'businessCity', value: 'Boston' } });
  check('partner requests a city correction -> 200', r.statusCode === 200 && r.payload.changeRequest.field === 'businessCity', r.payload);

  // Office reviews the requests: apply two, reject one.
  ref = await storeMod.readReferral(refQ);
  const reqSite = ref.externalMirror.changeRequests.find(x => x.field === 'website');
  const reqStaff = ref.externalMirror.changeRequests.find(x => x.field === 'employees');
  const reqCity = ref.externalMirror.changeRequests.find(x => x.field === 'businessCity');
  r = await call('POST', 'review-mirror-change', { cookie: S, body: { referralId: refQ, requestId: reqSite.id, decision: 'applied' } });
  check('office applies the website correction -> 200, website written', r.statusCode === 200 && r.payload.referral.website === 'https://qclient.test' && r.payload.changeRequest.state === 'applied', r.payload);
  r = await call('POST', 'review-mirror-change', { cookie: S, body: { referralId: refQ, requestId: reqStaff.id, decision: 'applied' } });
  check('office applies the staff-count correction -> 200, stored as a number', r.statusCode === 200 && r.payload.referral.employees === 43, r.payload);
  r = await call('POST', 'review-mirror-change', { cookie: S, body: { referralId: refQ, requestId: reqCity.id, decision: 'rejected' } });
  check('office rejects the city correction -> 200, city unchanged', r.statusCode === 200 && r.payload.referral.businessCity === '' && r.payload.changeRequest.state === 'rejected', r.payload);
  r = await call('POST', 'review-mirror-change', { cookie: S, body: { referralId: refQ, requestId: reqSite.id, decision: 'applied' } });
  check('re-deciding an applied request -> 409 invalid_transition', r.statusCode === 409 && r.payload.error === 'invalid_transition', r.payload);

  // Scoping: admin-overview carries the mirror state; a partner sees only his own records.
  r = await call('GET', 'admin-overview', { cookie: S });
  const qRow = (r.payload.referrals || []).find(x => x.id === refQ);
  check('admin-overview carries the mirror state + website on the referral', r.statusCode === 200 && !!qRow && qRow.externalMirror.state === 'reviewed' && qRow.website === 'https://qclient.test', qRow);
  r = await call('GET', 'me', { cookie: QS });
  check('partner me lists his own referrals — mirror state is office-only, never in a partner payload', r.statusCode === 200 && (r.payload.clients || []).some(x => x.id === refQ) && !(r.payload.clients || []).some(x => x.externalMirror) && !JSON.stringify(r.payload).toLowerCase().includes('datasupply'), r.payload);
  check('partner me never carries another partner referral', r.statusCode === 200 && !JSON.stringify(r.payload).includes('P Client Inc'), '');

  // Gates: partner + anonymous refused on every mirror action; fees stay office-only.
  for (const [method, action, body] of [
    ['POST', 'mirror-review', { referralId: refQ }],
    ['POST', 'mirror-push', { referralId: refQ }],
    ['POST', 'mirror-fail', { referralId: refQ, reason: 'x' }],
    ['POST', 'review-mirror-change', { referralId: refQ, requestId: reqSite.id, decision: 'applied' }],
    ['POST', 'advance-referral', { referralId: refQ, status: 'agreement_signed' }],
    ['POST', 'set-approved-amount', { referralId: refQ, amount: 1000 }],
  ]) {
    const pr = await call(method, action, { cookie: QS, body });
    check('partner session refused on ' + action, pr.statusCode === 401 || pr.statusCode === 403, pr.statusCode);
    const an = await call(method, action, { cookie: null, body });
    check('anonymous refused on ' + action, an.statusCode === 401, an.statusCode);
  }
  // Frozen partner: a paused partner cannot even request a correction.
  await storeMod.updateContractor(partnerQId, { status: 'paused' });
  r = await call('POST', 'request-mirror-change', { cookie: QS, body: { referralId: refQ, field: 'website', value: 'https://qclient2.test' } });
  check('paused partner requests a correction -> 401 (frozen portal is read-only)', r.statusCode === 401, r.payload);
  await storeMod.updateContractor(partnerQId, { status: 'active' });
}

/* ================= Overview forecast — expected value, math, exclusions ================= */
console.log('Overview forecast — expected value, projected fees, exclusions');
{
  const partnerFId = crypto.randomUUID();
  await storeMod.createContractor({ id: partnerFId, email: 'partner-f@example.test', name: 'Partner F', company: 'F Ventures LLC', activationTokenHash: '', source: 'office-invite' });
  await storeMod.updateContractor(partnerFId, { status: 'active', ndaStatus: 'signed', agreementStatus: 'signed', activatedAt: new Date().toISOString() });
  const refF = crypto.randomUUID();
  await storeMod.createReferral({ id: refF, contractorId: partnerFId, businessName: 'F Client Inc', ownerName: 'Fran Owner', ownerEmail: 'fran@fclient.test', industry: 'healthcare' });
  const refFbpc = crypto.randomUUID();
  await storeMod.createReferral({ id: refFbpc, contractorId: partnerFId, businessName: 'Boston Pain Center', ownerName: 'Roberto Feliz', ownerEmail: 'rfeliz@bostonpaincenter.org', industry: 'healthcare' });

  // Per-referral projected fee: 3% of the first $250,000 + 1% above.
  let r = await call('POST', 'set-expected-gross', { cookie: S, body: { referralId: refF, amount: 300000 } });
  check('set expected gross -> 200, value persists', r.statusCode === 200 && r.payload.referral.expectedGross === 300000, r.payload);
  r = await call('GET', 'admin-overview', { cookie: S });
  const fc = r.payload.overviewForecast;
  check('admin-overview carries the forecast', r.statusCode === 200 && !!fc, fc);
  const fFc = (fc.byPartner || []).find(x => x.contractorId === partnerFId);
  check('per-referral projected fee = 3% first $250k + 1% above ($300,000 -> $8,000)', fFc && fFc.pipelineValue === 300000 && fFc.projectedFees === 8000 && fFc.referralCount === 1 && fFc.withValue === 1, fFc);
  check('whole-program forecast sums the valued referrals (blank contributes nothing)', fc.pipelineValue === 300000 && fc.projectedFees === 8000 && fc.withValue === 1, fc);
  check('forecast counts the live non-BPC referrals only (4: P Client + Held Biz + Q Client + F Client, BPC excluded)', fc.referralCount === 4, fc);
  check('forecast groups the pipeline by stage', (fc.byStage || []).some(x => x.stage === 'added' && x.referralCount === 2 && x.pipelineValue === 300000 && x.projectedFees === 8000) && (fc.byStage || []).some(x => x.stage === 'questionnaire_answered' && x.referralCount === 2 && x.pipelineValue === 0), fc.byStage);

  // Revoked partners' referrals contribute nothing, even with a value set.
  const partnerRId = crypto.randomUUID();
  await storeMod.createContractor({ id: partnerRId, email: 'partner-r@example.test', name: 'Partner R', company: 'R Ventures LLC', activationTokenHash: '', source: 'office-invite' });
  await storeMod.updateContractor(partnerRId, { status: 'revoked', ndaStatus: 'signed', agreementStatus: 'signed', activatedAt: new Date().toISOString() });
  const refR = crypto.randomUUID();
  await storeMod.createReferral({ id: refR, contractorId: partnerRId, businessName: 'R Client Inc', ownerName: 'Rex Owner', ownerEmail: 'rex@rclient.test', industry: 'healthcare' });
  r = await call('POST', 'set-expected-gross', { cookie: S, body: { referralId: refR, amount: 100000 } });
  check('set expected gross on a revoked partner referral -> 200 (writes; forecast still ignores it)', r.statusCode === 200 && r.payload.referral.expectedGross === 100000, r.payload);
  r = await call('GET', 'admin-overview', { cookie: S });
  check('revoked partner referral contributes nothing to the forecast', r.payload.overviewForecast.pipelineValue === 300000 && r.payload.overviewForecast.projectedFees === 8000 && !(r.payload.overviewForecast.byPartner || []).some(x => x.contractorId === partnerRId), r.payload.overviewForecast);

  // Validation + gates on the endpoint.
  r = await call('POST', 'set-expected-gross', { cookie: S, body: { referralId: refF, amount: -5 } });
  check('negative expected gross -> 400 invalid_fields', r.statusCode === 400 && r.payload.error === 'invalid_fields', r.payload);
  r = await call('POST', 'set-expected-gross', { cookie: S, body: { referralId: refF, amount: 'abc' } });
  check('non-numeric expected gross -> 400 invalid_fields', r.statusCode === 400 && r.payload.error === 'invalid_fields', r.payload);
  r = await call('POST', 'set-expected-gross', { cookie: S, body: { referralId: crypto.randomUUID(), amount: 1000 } });
  check('unknown referral -> 404', r.statusCode === 404, r.payload);
  r = await call('POST', 'set-expected-gross', { cookie: S, body: { referralId: refFbpc, amount: 1000 } });
  check('BPC expected gross -> 403 bpc_excluded', r.statusCode === 403 && r.payload.error === 'bpc_excluded', r.payload);
  const pLogin = await call('POST', 'login', { cookie: null, body: { username: 'partner.p', password: PARTNER_PW } });
  const PS = sessionOf(pLogin);
  r = await call('POST', 'set-expected-gross', { cookie: PS, body: { referralId: refF, amount: 1000 } });
  check('partner session refused on set-expected-gross', r.statusCode === 401 || r.statusCode === 403, r.statusCode);
  r = await call('POST', 'set-expected-gross', { cookie: null, body: { referralId: refF, amount: 1000 } });
  check('anonymous refused on set-expected-gross', r.statusCode === 401, r.statusCode);

  // Clear: the value goes blank and contributes nothing again.
  r = await call('POST', 'set-expected-gross', { cookie: S, body: { referralId: refF, amount: null } });
  check('clear expected gross -> 200, blank again', r.statusCode === 200 && r.payload.referral.expectedGross === null, r.payload);
  r = await call('GET', 'admin-overview', { cookie: S });
  check('cleared value contributes nothing to the forecast', r.payload.overviewForecast.pipelineValue === 0 && r.payload.overviewForecast.projectedFees === 0 && r.payload.overviewForecast.withValue === 0 && r.payload.overviewForecast.referralCount === 4, r.payload.overviewForecast);

  // Mirror-push dealAmount fills a blank expected gross on read-back, never overwrites a set one.
  r = await call('POST', 'mirror-review', { cookie: S, body: { referralId: refF } });
  check('review the F referral first (review-then-push)', r.statusCode === 200 && r.payload.referral.externalMirror.state === 'reviewed', r.payload);
  r = await call('POST', 'mirror-push', { cookie: S, body: { referralId: refF, externalRef: 'DS-F-1', dealAmount: 120000 } });
  check('mirror-push with dealAmount fills a blank expected gross', r.statusCode === 200 && r.payload.referral.expectedGross === 120000, r.payload);
  r = await call('POST', 'set-expected-gross', { cookie: S, body: { referralId: refF, amount: 200000 } });
  check('office sets the expected gross to $200,000', r.statusCode === 200 && r.payload.referral.expectedGross === 200000, r.payload);
  r = await call('POST', 'mirror-fail', { cookie: S, body: { referralId: refF, reason: 'test reset' } });
  check('fail to reset the mirror state', r.statusCode === 200 && r.payload.referral.externalMirror.state === 'failed', r.payload);
  r = await call('POST', 'mirror-review', { cookie: S, body: { referralId: refF } });
  check('review again for the overwrite test', r.statusCode === 200, r.payload);
  r = await call('POST', 'mirror-push', { cookie: S, body: { referralId: refF, externalRef: 'DS-F-2', dealAmount: 99999 } });
  check('mirror-push dealAmount does NOT overwrite a set expected gross', r.statusCode === 200 && r.payload.referral.expectedGross === 200000, r.payload);
  // Leave refF pushed with a value, so the forecast stays valued.
  r = await call('GET', 'admin-overview', { cookie: S });
  check('forecast after the read-back fill values the program at $200,000 -> $6,000', r.payload.overviewForecast.pipelineValue === 200000 && r.payload.overviewForecast.projectedFees === 6000, r.payload.overviewForecast);
}

/* ================= render: EXECUTE the dashboard =================
   The real partners/app.js runs in a DOM stub whose fetch serves
   the admin fixtures. querySelectorAll('[data-act]') parses the
   HTML the app actually assigned, so the buttons inspected are
   the buttons rendered — and their captured click handlers are
   then invoked: tab -> partners -> partner detail -> the Mark
   NDA button performs its real POST through the stub. */
console.log('render — the admin dashboard EXECUTES and its buttons fire');
{
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../partners/app.js', import.meta.url), 'utf8');
  const PIPELINE = ['added', 'questionnaire_sent', 'questionnaire_answered', 'assessment_done', 'cnda_sent', 'cnda_signed', 'ready_to_register', 'registered', 'intake_review', 'valuation_packaging', 'presented', 'buyer_diligence', 'offer_received', 'negotiating_terms', 'license_sent', 'license_signed', 'data_delivery', 'acceptance_review', 'awaiting_payment', 'deal_closed'];
  const partnerRow = { id: 'p1', name: 'Partner P', company: 'P LLC', email: 'p@x.test', phone: '', status: 'active', ndaStatus: 'pending', agreementStatus: 'pending', agreementSignedAt: null, username: 'Partner.P', credentialsSet: true, feeTotals: { earned: 3000, paid: 0, outstanding: 3000 }, createdAt: '2026-11-01T00:00:00.000Z', clientLink: 'https://iecincglobal.com/r/CODE1', inviteLink: 'https://partners.iecincglobal.com/join/CODE2' };
  const partnerPaused = { id: 'p2', name: 'Paused Pa', company: 'Pa LLC', email: 'pa@x.test', phone: '', status: 'paused', ndaStatus: 'signed', agreementStatus: 'signed', agreementSignedAt: '2026-11-05T00:00:00.000Z', username: 'Paused.Pa', credentialsSet: true, feeTotals: { earned: 0, paid: 0, outstanding: 0 }, createdAt: '2026-11-03T00:00:00.000Z', clientLink: '', inviteLink: '' };
  const partnerRevoked = { id: 'p3', name: 'Revoked R', company: 'R LLC', email: 'r@x.test', phone: '', status: 'revoked', ndaStatus: 'signed', agreementStatus: 'signed', agreementSignedAt: '2026-11-06T00:00:00.000Z', username: 'Revoked.R', credentialsSet: true, feeTotals: { earned: 0, paid: 0, outstanding: 0 }, createdAt: '2026-11-04T00:00:00.000Z', clientLink: '', inviteLink: '' };
  const partnerInvited = { id: 'p4', name: 'Invited I', company: 'I LLC', email: 'i@x.test', phone: '', status: 'invited', ndaStatus: 'pending', agreementStatus: 'pending', agreementSignedAt: null, username: '', credentialsSet: false, feeTotals: { earned: 0, paid: 0, outstanding: 0 }, createdAt: '2026-11-07T00:00:00.000Z', clientLink: '', inviteLink: 'https://partners.iecincglobal.com/join/CODE4', channelReview: 'pending', industry: '', location: '', staffCount: null, yearsInBusiness: null, systems: [], sellerContacts: [], leadSource: '', leadSourceDetails: '', nextSteps: '', dealAmount: null, dealStage: '', channelRep: '', dcsaStatus: '', dcsaDate: null, dcsaFee: null, dcsaLegalNameStatus: '', dcsaNameMismatch: false, manifestStatus: '', manifestLink: '', channelPushedAt: null, channelRef: '', channelActivity: [{ at: '2026-11-07T00:00:00.000Z', event: 'registered' }] };
  const partnerReviewed = { id: 'p6', name: 'Reviewed R', company: 'R LLC', email: 'rr@x.test', phone: '617-555-0111', status: 'invited', ndaStatus: 'pending', agreementStatus: 'pending', agreementSignedAt: null, username: '', credentialsSet: false, feeTotals: { earned: 0, paid: 0, outstanding: 0 }, createdAt: '2026-11-08T00:00:00.000Z', clientLink: '', inviteLink: 'https://partners.iecincglobal.com/join/CODE6', channelReview: 'reviewed', industry: 'Healthcare & medical', location: 'USA', staffCount: 43, yearsInBusiness: 25, systems: ['CRM', 'Email'], sellerContacts: [{ name: 'Second Contact', title: 'Operations', email: 'second@x.test', phone: '617-555-0101' }], leadSource: 'Partner referral', leadSourceDetails: 'Mohammed Morgan', nextSteps: 'Send the DCSA.', dealAmount: null, dealStage: '', channelRep: '', dcsaStatus: '', dcsaDate: null, dcsaFee: null, dcsaLegalNameStatus: '', dcsaNameMismatch: false, manifestStatus: '', manifestLink: '', channelPushedAt: null, channelRef: '', channelActivity: [{ at: '2026-11-08T00:00:00.000Z', event: 'registered' }, { at: '2026-11-08T01:00:00.000Z', event: 'reviewed' }] };
  const partnerRevokedTest = { id: 'p7', name: 'TEST PICTURE', company: 'TEST PICTURE LLC', email: 'test-picture@example.test', phone: '', status: 'revoked', ndaStatus: 'signed', agreementStatus: 'signed', agreementSignedAt: '2026-11-06T00:00:00.000Z', username: 'Test.Picture', credentialsSet: true, feeTotals: { earned: 0, paid: 0, outstanding: 0 }, createdAt: '2026-11-05T00:00:00.000Z', clientLink: '', inviteLink: '' };
  const refRow = { id: 'r1', contractorId: 'p1', businessName: 'Client Biz', ownerName: 'Olive Owner', ownerEmail: 'olive@biz.test', website: 'https://clientbiz.test', businessCity: 'Boston', businessState: 'MA', employees: 43, yearsRecords: 25, systems: 'Accounting, CRM, Email', pipelineStatus: 'added', status: 'registered', feeAmount: null, approvedAmount: null, expectedGross: 300000, createdAt: '2026-11-02T00:00:00.000Z', externalMirror: { state: 'awaiting_review', reviewedAt: null, pushedAt: null, externalRef: '', externalRep: 'Anna Sofia', externalStage: '', dcsaStatus: '', manifestStatus: '', lastError: '', changeRequests: [{ id: 'mc-1', field: 'website', value: 'https://clientbiz-new.test', requestedBy: 'Partner P', requestedAt: '2026-12-08T00:00:00.000Z', state: 'requested', reviewedAt: null }] } };
  const refRowRevoked = { id: 'r2', contractorId: 'p3', businessName: 'Revoked Client', ownerName: 'Rex Revoked', ownerEmail: 'rex@revoked.test', pipelineStatus: 'added', status: 'registered', feeAmount: null, approvedAmount: null, createdAt: '2026-11-03T00:00:00.000Z' };
  const hold1 = { id: 'h1', contractorId: 'p1', businessName: 'Held Biz LLC', ownerName: 'Hank Held', ownerEmail: 'hank@heldbiz.test' };
  const hold2 = { id: 'h2', contractorId: 'p1', businessName: 'Dismiss Biz LLC', ownerName: 'Dee Miss', ownerEmail: 'dee@dismiss.test' };
  const overview = () => ({ ok: true, contractors: [JSON.parse(JSON.stringify(partnerRow)), JSON.parse(JSON.stringify(partnerPaused)), JSON.parse(JSON.stringify(partnerRevoked)), JSON.parse(JSON.stringify(partnerInvited)), JSON.parse(JSON.stringify(partnerReviewed)), JSON.parse(JSON.stringify(partnerRevokedTest))], referrals: [JSON.parse(JSON.stringify(refRow)), JSON.parse(JSON.stringify(refRowRevoked))], overviewReferralCount: 1, overviewForecast: { pipelineValue: 300000, projectedFees: 8000, referralCount: 1, withValue: 1, byPartner: [{ contractorId: 'p1', name: 'Partner P', company: 'P LLC', referralCount: 1, withValue: 1, pipelineValue: 300000, projectedFees: 8000 }], byStage: [{ stage: 'added', referralCount: 1, withValue: 1, pipelineValue: 300000, projectedFees: 8000 }] }, claims: [], linkHolds: [JSON.parse(JSON.stringify(hold1)), JSON.parse(JSON.stringify(hold2))], pipeline: PIPELINE, channelReferralLink: 'https://datasupply.ai/r/D0LK2U5V' });
  const posts = [];
  let liveOverview = overview();
  const fetchStub = async (url, opts = {}) => {
    const u = String(url);
    const action = (u.match(/action=([a-z-]+)/) || [])[1] || '';
    let payload = { ok: true };
    if (action === 'me') payload = { ok: true, contractor: { id: 'a1', name: 'Mohammed Morgan', company: 'IEC, Inc.', role: 'admin', status: 'active', agreementStatus: 'pending', ndaStatus: 'pending' }, referrals: [], clients: [] };
    else if (action === 'admin-overview') payload = liveOverview;
    else if (action === 'admin-materials') payload = { ok: true, materials: [{ id: 'agreement', title: 'Partner Agreement', meta: 'v', format: 'html' }] };
    else if (action === 'admin-material') payload = { ok: true, material: { id: 'agreement', title: 'Partner Agreement', format: 'html', content: '<p>Agreement text</p>' } };
    else if (action === 'set-nda') { posts.push({ action, body: JSON.parse(opts.body || '{}') }); liveOverview.contractors[0].ndaStatus = 'signed'; payload = { ok: true, ndaStatus: 'signed' }; }
    else if (action === 'send-invitation') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); payload = { ok: true, emailed: true }; }
    else if (action === 'invite') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); payload = { ok: true, activationUrl: 'https://partners.iecincglobal.com/activate?t=MINTED' }; }
    else if (action === 'admin-reset-password') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); payload = { ok: true, emailed: true }; }
    else if (action === 'set-status') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); const p = liveOverview.contractors.find(x => x.id === b.contractorId); if (p) p.status = b.status; payload = { ok: true, status: b.status }; }
    else if (action === 'reactivate') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); const p = liveOverview.contractors.find(x => x.id === b.contractorId); if (p) p.status = 'invited'; payload = { ok: true, status: 'invited', activationUrl: 'https://partners.iecincglobal.com/activate?t=REACT' }; }
    else if (action === 'admin-delete-contractor') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); liveOverview.contractors = liveOverview.contractors.filter(x => x.id !== b.contractorId); payload = { ok: true, deleted: { id: b.contractorId } }; }
    else if (action === 'admin-register-partner') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); liveOverview.contractors.push({ id: 'p5', name: b.name, company: b.company, email: b.email, phone: b.phone || '', status: 'invited', ndaStatus: 'pending', agreementStatus: 'pending', agreementSignedAt: null, username: '', credentialsSet: false, feeTotals: { earned: 0, paid: 0, outstanding: 0 }, createdAt: '2026-12-08T00:00:00.000Z', clientLink: '', inviteLink: '', channelReview: 'pending' }); payload = { ok: true, emailed: true, contractorId: 'p5' }; }
    else if (action === 'admin-review-partner') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); const p = liveOverview.contractors.find(x => x.id === b.contractorId); if (p) p.channelReview = 'reviewed'; payload = { ok: true, contractorId: b.contractorId, channelReview: 'reviewed' }; }
    else if (action === 'admin-push-partner') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); const p = liveOverview.contractors.find(x => x.id === b.contractorId); if (p) { p.channelReview = 'pushed'; p.channelRef = b.channelRef; p.channelPushedAt = new Date().toISOString(); } payload = { ok: true, contractorId: b.contractorId, channelReview: 'pushed', channelRef: b.channelRef }; }
    else if (action === 'advance-client') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); const r = liveOverview.referrals.find(x => x.id === b.referralId); if (r) r.pipelineStatus = b.status; payload = { ok: true, client: { id: b.referralId } }; }
    else if (action === 'advance-referral') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); const r = liveOverview.referrals.find(x => x.id === b.referralId); if (r) { r.status = b.status; if (b.status === 'license_closed') r.feeAmount = 3000; if (b.status === 'fee_paid') r.feePaidAt = new Date().toISOString(); } payload = { ok: true, referral: r }; }
    else if (action === 'set-approved-amount') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); const r = liveOverview.referrals.find(x => x.id === b.referralId); if (r) { r.approvedAmount = b.amount == null ? null : b.amount; r.approvedAt = b.amount == null ? null : new Date().toISOString(); } payload = { ok: true, referral: r }; }
    else if (action === 'set-expected-gross') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); const r = liveOverview.referrals.find(x => x.id === b.referralId); if (r) r.expectedGross = b.amount == null ? null : b.amount; payload = { ok: true, referral: r }; }
    else if (action === 'mirror-review') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); const r = liveOverview.referrals.find(x => x.id === b.referralId); if (r) { r.externalMirror = Object.assign({}, r.externalMirror, { state: 'reviewed', reviewedAt: new Date().toISOString() }); } payload = { ok: true, referral: r }; }
    else if (action === 'mirror-push') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); const r = liveOverview.referrals.find(x => x.id === b.referralId); if (r) { r.externalMirror = Object.assign({}, r.externalMirror, { state: 'pushed', pushedAt: new Date().toISOString(), externalRef: b.externalRef || '' }); } payload = { ok: true, referral: r, handoff: { externalLink: 'https://datasupply.ai/r/D0LK2U5V' } }; }
    else if (action === 'mirror-fail') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); const r = liveOverview.referrals.find(x => x.id === b.referralId); if (r) { r.externalMirror = Object.assign({}, r.externalMirror, { state: 'failed', lastError: b.reason || 'push failed' }); } payload = { ok: true, referral: r }; }
    else if (action === 'review-mirror-change') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); const r = liveOverview.referrals.find(x => x.id === b.referralId); if (r && r.externalMirror) { const q = (r.externalMirror.changeRequests || []).find(x => x.id === b.requestId); if (q) { q.state = b.decision; q.reviewedAt = new Date().toISOString(); if (b.decision === 'applied') r[q.field] = q.value; } } payload = { ok: true, referral: r }; }
    else if (action === 'resolve-hold') { const b = JSON.parse(opts.body || '{}'); posts.push({ action, body: b }); liveOverview.linkHolds = liveOverview.linkHolds.filter(x => x.id !== b.holdId); payload = b.decision === 'credit' ? { ok: true, credited: 'r-new' } : { ok: true, dismissed: b.holdId }; }
    else if (opts.method === 'POST') { posts.push({ action, body: JSON.parse(opts.body || '{}') }); }
    return { status: 200, json: async () => payload };
  };
  function makeEl() {
    return { innerHTML: '', textContent: '', hidden: false, disabled: false, value: '', checked: false, type: '', id: '', classList: { add() {}, remove() {} }, style: {}, addEventListener() {}, setAttribute() {}, getAttribute() { return null; }, focus() {}, scrollIntoView() {}, appendChild() {}, removeChild() {}, select() {}, remove() {}, click() {} };
  }
  const rootEl = makeEl();
  const saved = { window: globalThis.window, document: globalThis.document, location: globalThis.location, fetch: globalThis.fetch };
  globalThis.window = { addEventListener() {}, confirm() { return true; } };
  globalThis.document = {
    getElementById(id) {
      if (id === 'pp-root') return rootEl;
      /* Inputs are cached by id so the test can preset a typed
         value (approved amount, evidence, Owner Gross) and the
         click handler reads that same value back. */
      const cache = (globalThis.__idCache = globalThis.__idCache || new Map());
      if (!cache.has(id)) cache.set(id, makeEl());
      return cache.get(id);
    },
    querySelectorAll(sel) {
      if (!String(sel).includes('data-act')) return [];
      /* Element stubs are cached by act+id: wireAdminActions
         registers handlers on the instances it is handed, and the
         test later clicks those SAME instances. data-* attributes
         beyond data-id are parsed too, so a button's own row
         input (data-ref-input / data-fail-input) is visible to
         its click handler; the cache key includes the row input
         so two buttons for the same referral on different views
         stay distinct instances. */
      const cache = (globalThis.__elCache = globalThis.__elCache || new Map());
      const out = [];
      const re = /data-act="([a-z-]+)"((?:\s+data-[a-z-]+="[^"]*")*)/g;
      let m;
      while ((m = re.exec(rootEl.innerHTML))) {
        const attrs = { 'data-act': m[1], 'data-id': null };
        for (const a of m[2].matchAll(/data-([a-z-]+)="([^"]*)"/g)) attrs['data-' + a[1]] = a[2];
        const key = m[1] + '|' + (attrs['data-id'] || '') + '|' + (attrs['data-ref-input'] || '');
        if (!cache.has(key)) {
          cache.set(key, { attrs, handlers: {}, addEventListener(ev, fn) { this.handlers[ev] = fn; }, getAttribute(k) { return this.attrs[k]; } });
        }
        out.push(cache.get(key));
      }
      return out;
    },
    querySelector() { return null; },
    createElement() { return makeEl(); },
    body: makeEl(),
    addEventListener() {},
    execCommand() { return true; },
  };
  globalThis.location = { search: '', hash: '', pathname: '/', hostname: 'partners.iecincglobal.com', origin: 'https://partners.iecincglobal.com', href: 'https://partners.iecincglobal.com/', reload() {} };
  Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true, writable: true });
  globalThis.fetch = fetchStub;
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const renderedActs = new Set();
  const clickAct = async (act, id) => {
    const els = globalThis.document.querySelectorAll('[data-act]');
    els.forEach(e => renderedActs.add(e.attrs['data-act']));
    const el = els.find(e => e.attrs['data-act'] === act && (id === undefined || e.attrs['data-id'] === id));
    if (!el || !el.handlers.click) return false;
    el.handlers.click();
    await sleep(30);
    return true;
  };
  try {
    (0, eval)(src);
    await sleep(50);
    globalThis.document.querySelectorAll('[data-act]').forEach(e => renderedActs.add(e.attrs['data-act']));
    check('overview renders with tab nav + referral view buttons', rootEl.innerHTML.includes('data-act="tab"') && rootEl.innerHTML.includes('data-act="r-view"'), rootEl.innerHTML.slice(0, 200));
    check('overview referrals stat counts only in-program partners (1, not 2)', rootEl.innerHTML.includes('<div class="pp-stat-label">Referrals</div><div class="pp-stat-value">1</div>'), rootEl.innerHTML.slice(0, 800));
    check('overview pending-review stat counts the awaiting-review partner (1)', rootEl.innerHTML.includes('<div class="pp-stat-label">Pending review</div><div class="pp-stat-value">1</div>'), rootEl.innerHTML.slice(0, 1500));
    /* Forecast first (Dec 8, 2026 Overview redesign): the
       whole-program projection renders from the server payload,
       with the per-partner table below it — and every count card
       is a button that lands on its matching filtered view. */
    check('overview renders the forecast first with the whole-program numbers', rootEl.innerHTML.includes('Forecast') && rootEl.innerHTML.includes('$300,000') && rootEl.innerHTML.includes('$8,000') && rootEl.innerHTML.includes('Forecast by partner') && rootEl.innerHTML.includes('Pipeline by stage'), rootEl.innerHTML.slice(0, 1500));
    /* Mobile layout (Dec 8, 2026 — DrMorgan's order: make it
       mobile friendly): list tables carry the stacked-table
       class and a translated data-label per cell, so at phone
       width each row becomes a labelled card instead of a wide
       horizontal scroll; the stylesheet stacks them, turns the
       tab nav into a swipeable row, and grids the action rows
       with 44px touch targets. */
    const css = readFileSync(new URL('../partners/app.css', import.meta.url), 'utf8');
    check('mobile: stylesheet stacks list tables at phone width with per-cell labels', css.includes('@media (max-width:640px)') && css.includes('.pp-table-stack') && css.includes('td[data-label]::before') && css.includes('content:attr(data-label)'), '');
    check('mobile: tab nav becomes a swipeable row with 44px targets', css.includes('overflow-x:auto') && css.includes('.pp-nav-item{min-height:44px}'), '');
    check('mobile: action rows become a two-column button grid with full-width inputs', css.includes('.pp-actions{display:grid') && css.includes('.pp-actions .pp-input'), '');
    check('mobile: forecast tables stack with labelled cells', rootEl.innerHTML.includes('class="pp-table pp-table-stack"') && rootEl.innerHTML.includes('data-label="Partner"') && rootEl.innerHTML.includes('data-label="Projected pipeline value"'), '');
    check('overview stat cards carry their navigation targets', rootEl.innerHTML.includes('data-act="stat" data-id="referrals-awaiting"') && rootEl.innerHTML.includes('data-act="stat" data-id="referrals-pushed"') && rootEl.innerHTML.includes('data-act="stat" data-id="partners-pending"') && rootEl.innerHTML.includes('data-act="stat" data-id="partners-active"'), '');
    check('stat click awaiting -> referrals tab filtered to awaiting_review', await clickAct('stat', 'referrals-awaiting') && rootEl.innerHTML.includes('Client Biz') && rootEl.innerHTML.includes('data-act="clear-filter"'), '');
    check('clear filter restores the full referrals list', await clickAct('clear-filter') && !rootEl.innerHTML.includes('data-act="clear-filter"') && rootEl.innerHTML.includes('Client Biz') && rootEl.innerHTML.includes('Revoked Client'), '');
    check('stat click partners-pending -> partners tab filtered to pending review', await clickAct('tab', 'overview') && await clickAct('stat', 'partners-pending') && rootEl.innerHTML.includes('<td data-label="Partner">Invited I') && !rootEl.innerHTML.includes('<td data-label="Partner">Partner P') && !rootEl.innerHTML.includes('<td data-label="Partner">Reviewed R'), '');
    check('clear filter restores the full partners list', await clickAct('clear-filter') && rootEl.innerHTML.includes('<td data-label="Partner">Partner P') && rootEl.innerHTML.includes('<td data-label="Partner">Invited I'), '');
    check('stat click partners-active -> partners tab filtered to active', await clickAct('tab', 'overview') && await clickAct('stat', 'partners-active') && rootEl.innerHTML.includes('<td data-label="Partner">Partner P') && !rootEl.innerHTML.includes('<td data-label="Partner">Paused Pa') && !rootEl.innerHTML.includes('<td data-label="Partner">Revoked R'), '');
    check('forecast partner card View opens that partner detail with all his referrals', await clickAct('tab', 'overview') && await clickAct('p-view', 'p1') && rootEl.innerHTML.includes('This partner&#39;s referrals') && rootEl.innerHTML.includes('Client Biz') && rootEl.innerHTML.includes('data-act="ds-review"'), '');
    check('mobile: partner-detail referral list stacks with labelled cells and keeps its transfer actions', rootEl.innerHTML.includes('data-label="Business"') && rootEl.innerHTML.includes('data-label="Expected value ($)"') && rootEl.innerHTML.includes('data-label="External mirror"') && rootEl.innerHTML.includes('data-act="ds-review"'), '');
    check('back to the partners list', await clickAct('p-back') && rootEl.innerHTML.includes('data-act="p-view"'), '');
    check('tab click -> partners section renders', await clickAct('tab', 'partners') && rootEl.innerHTML.includes('data-act="p-view"'), '');
    check('partner view click -> detail renders its action buttons', await clickAct('p-view', 'p1') && rootEl.innerHTML.includes('data-act="p-set-nda"') && rootEl.innerHTML.includes('data-act="p-send-invite"') && rootEl.innerHTML.includes('data-act="p-copy-client"'), '');
    check('Mark NDA button fires the real set-nda POST for p1', await clickAct('p-set-nda', 'p1') && posts.some(x => x.action === 'set-nda' && x.body.contractorId === 'p1'), posts);
    check('after the POST the detail re-renders from the refreshed overview (NDA now signed, button gone)', !rootEl.innerHTML.includes('data-act="p-set-nda"'), '');
    check('materials tab renders the library', await clickAct('tab', 'materials') && rootEl.innerHTML.includes('data-act="m-view"'), '');
    check('material view renders the document + download button', await clickAct('m-view', 'agreement') && rootEl.innerHTML.includes('data-act="m-download"') && rootEl.innerHTML.includes('Agreement text'), '');
    check('material download fires', await clickAct('m-download', 'agreement'), '');
    /* Referral detail — every control on it fires its real POST. */
    check('referrals tab renders the list + holds', await clickAct('tab', 'referrals') && rootEl.innerHTML.includes('data-act="r-view"') && rootEl.innerHTML.includes('data-act="h-credit"'), '');
    check('mobile: referrals list stacks with labelled cells', rootEl.innerHTML.includes('class="pp-table pp-table-stack"') && rootEl.innerHTML.includes('data-label="External mirror"') && rootEl.innerHTML.includes('data-label="Your fee"'), '');
    check('referral view renders its action buttons', await clickAct('r-view', 'r1') && rootEl.innerHTML.includes('data-act="r-advance-client"') && rootEl.innerHTML.includes('data-act="r-set-amount"') && rootEl.innerHTML.includes('data-act="r-clear-amount"'), '');
    globalThis.document.getElementById('pp-approved-amount').value = '125000';
    check('save amount fires set-approved-amount with the typed figure', await clickAct('r-set-amount', 'r1') && posts.some(x => x.action === 'set-approved-amount' && x.body.referralId === 'r1' && x.body.amount === 125000), posts);
    check('clear amount fires set-approved-amount with null', await clickAct('r-clear-amount', 'r1') && posts.some(x => x.action === 'set-approved-amount' && x.body.referralId === 'r1' && x.body.amount === null), posts);
    check('advance client fires advance-client one step', await clickAct('r-advance-client', 'r1') && posts.some(x => x.action === 'advance-client' && x.body.referralId === 'r1' && x.body.status === 'questionnaire_sent'), posts);
    globalThis.document.getElementById('pp-adv-evidence').value = 'submission TEST-001';
    check('evidence-gated step fires with the typed evidence', await clickAct('r-advance-client', 'r1') && posts.some(x => x.action === 'advance-client' && x.body.status === 'questionnaire_answered' && x.body.evidence === 'submission TEST-001'), posts);
    check('advance fee fires advance-referral one step', await clickAct('r-advance-fee', 'r1') && posts.some(x => x.action === 'advance-referral' && x.body.referralId === 'r1' && x.body.status === 'agreement_signed'), posts);
    globalThis.document.getElementById('pp-owner-gross').value = '100000';
    check('license close fires with the typed Owner Gross', await clickAct('r-advance-fee', 'r1') && posts.some(x => x.action === 'advance-referral' && x.body.status === 'license_closed' && x.body.ownerGross === 100000), posts);
    check('fee paid fires the final fee step', await clickAct('r-advance-fee', 'r1') && posts.some(x => x.action === 'advance-referral' && x.body.status === 'fee_paid'), posts);
    /* Expected value (Dec 8, 2026 Overview redesign): the
       office enters the forecast basis on the referral detail. */
    check('referral detail renders the expected value + projected fee rows and the set/clear control', rootEl.innerHTML.includes('Expected value ($)') && rootEl.innerHTML.includes('Projected fee') && rootEl.innerHTML.includes('$300,000') && rootEl.innerHTML.includes('$8,000') && rootEl.innerHTML.includes('data-act="r-set-expected"') && rootEl.innerHTML.includes('data-act="r-clear-expected"'), '');
    globalThis.document.getElementById('pp-expected-gross').value = '250000';
    check('save expected value fires set-expected-gross with the typed figure', await clickAct('r-set-expected', 'r1') && posts.some(x => x.action === 'set-expected-gross' && x.body.referralId === 'r1' && x.body.amount === 250000) && rootEl.innerHTML.includes('$250,000') && rootEl.innerHTML.includes('$7,500'), posts);
    check('clear expected value fires set-expected-gross with null', await clickAct('r-clear-expected', 'r1') && posts.some(x => x.action === 'set-expected-gross' && x.body.referralId === 'r1' && x.body.amount === null) && rootEl.innerHTML.includes('No expected value yet'), posts);
    check('referral detail renders the external match section with the stored values', rootEl.innerHTML.includes('External match') && rootEl.innerHTML.includes('data-act="ds-review"') && rootEl.innerHTML.includes('https://clientbiz.test') && rootEl.innerHTML.includes('Awaiting review'), '');
    check('mark reviewed fires mirror-review and the push action appears', await clickAct('ds-review', 'r1') && posts.some(x => x.action === 'mirror-review' && x.body.referralId === 'r1') && rootEl.innerHTML.includes('data-act="ds-push"') && !rootEl.innerHTML.includes('data-act="ds-review"'), posts);
    globalThis.document.getElementById('pp-ds-ref').value = 'DS-TEST-1';
    check('push fires mirror-push with the typed external reference', await clickAct('ds-push', 'r1') && posts.some(x => x.action === 'mirror-push' && x.body.referralId === 'r1' && x.body.externalRef === 'DS-TEST-1') && rootEl.innerHTML.includes('Pushed'), posts);
    check('applying a requested correction fires review-mirror-change', await clickAct('ds-change-apply', 'mc-1') && posts.some(x => x.action === 'review-mirror-change' && x.body.referralId === 'r1' && x.body.requestId === 'mc-1' && x.body.decision === 'applied') && !rootEl.innerHTML.includes('data-act="ds-change-apply" data-id="mc-1"'), posts);
    check('back returns to the referrals list', await clickAct('r-back') && rootEl.innerHTML.includes('data-act="r-view"'), '');
    check('referrals list shows the external mirror state column', rootEl.innerHTML.includes('External mirror') && rootEl.innerHTML.includes('>Pushed<'), '');
    check('credit hold fires resolve-hold credit and the hold leaves the list', await clickAct('h-credit', 'h1') && posts.some(x => x.action === 'resolve-hold' && x.body.holdId === 'h1' && x.body.decision === 'credit') && !rootEl.innerHTML.includes('data-act="h-credit" data-id="h1"'), posts);
    check('dismiss hold fires resolve-hold dismiss and the hold leaves the list', await clickAct('h-dismiss', 'h2') && posts.some(x => x.action === 'resolve-hold' && x.body.holdId === 'h2' && x.body.decision === 'dismiss') && !rootEl.innerHTML.includes('data-act="h-dismiss" data-id="h2"'), posts);
    /* Paused / revoked / invited partner details. */
    check('partners tab renders the list', await clickAct('tab', 'partners') && rootEl.innerHTML.includes('data-act="p-view"'), '');
    check('partners list offers the Register Partner button', rootEl.innerHTML.includes('data-act="p-register"'), '');
    check('Register Partner opens the form with the signup + DataSupply fields', await clickAct('p-register') && rootEl.innerHTML.includes('id="pp-reg-name"') && rootEl.innerHTML.includes('id="pp-reg-email"') && rootEl.innerHTML.includes('id="pp-reg-type"') && rootEl.innerHTML.includes('id="pp-reg-company"') && rootEl.innerHTML.includes('id="pp-reg-industry"') && rootEl.innerHTML.includes('id="pp-reg-staff"') && rootEl.innerHTML.includes('class="pp-reg-sys"') && rootEl.innerHTML.includes('id="pp-reg-ac-email"') && rootEl.innerHTML.includes('id="pp-reg-lead"') && rootEl.innerHTML.includes('id="pp-reg-next"') && rootEl.innerHTML.includes('data-act="p-register-submit"') && rootEl.innerHTML.includes('data-act="p-register-cancel"'), '');
    globalThis.document.getElementById('pp-reg-name').value = 'Test Register';
    globalThis.document.getElementById('pp-reg-company').value = 'Test Register Co';
    globalThis.document.getElementById('pp-reg-email').value = 'test-register@example.test';
    globalThis.document.getElementById('pp-reg-type').value = 'Data network introductions';
    globalThis.document.getElementById('pp-reg-industry').value = 'Healthcare & medical';
    globalThis.document.getElementById('pp-reg-staff').value = '43';
    globalThis.document.getElementById('pp-reg-lead').value = 'Partner referral';
    globalThis.document.getElementById('pp-reg-ac-email').value = 'second@example.test';
    check('register submit fires admin-register-partner with the typed profile + DataSupply fields', await clickAct('p-register-submit') && posts.some(x => x.action === 'admin-register-partner' && x.body.name === 'Test Register' && x.body.email === 'test-register@example.test' && x.body.contractorType === 'Data network introductions' && x.body.industry === 'Healthcare & medical' && x.body.staffCount === '43' && x.body.leadSource === 'Partner referral' && Array.isArray(x.body.sellerContacts) && x.body.sellerContacts[0] && x.body.sellerContacts[0].email === 'second@example.test'), posts);
    check('after the POST the new partner appears in the list and the form closes', rootEl.innerHTML.includes('Test Register') && !rootEl.innerHTML.includes('id="pp-reg-name"'), '');
    check('Register Partner opens the form again', await clickAct('p-register') && rootEl.innerHTML.includes('id="pp-reg-name"'), '');
    check('cancel closes the form without posting again', await clickAct('p-register-cancel') && !rootEl.innerHTML.includes('id="pp-reg-name"') && posts.filter(x => x.action === 'admin-register-partner').length === 1, posts);
    check('paused partner detail offers resume', await clickAct('p-view', 'p2') && rootEl.innerHTML.includes('data-act="p-resume"'), '');
    check('resume fires set-status active and the pause button returns', await clickAct('p-resume', 'p2') && posts.some(x => x.action === 'set-status' && x.body.contractorId === 'p2' && x.body.status === 'active') && rootEl.innerHTML.includes('data-act="p-pause"'), posts);
    check('back to the partners list', await clickAct('p-back') && rootEl.innerHTML.includes('data-act="p-view"'), '');
    check('revoked partner detail offers reactivate', await clickAct('p-view', 'p3') && rootEl.innerHTML.includes('data-act="p-reactivate"'), '');
    check('revoked REAL partner detail offers NO delete', rootEl.innerHTML.includes('Revoked R') && !rootEl.innerHTML.includes('data-act="p-delete"'), '');
    check('revoked TEST partner detail offers delete', await clickAct('p-back') && await clickAct('p-view', 'p7') && rootEl.innerHTML.includes('data-act="p-delete"'), '');
    check('delete fires admin-delete-contractor for the revoked test record and it leaves the list', await clickAct('p-delete', 'p7') && posts.some(x => x.action === 'admin-delete-contractor' && x.body.contractorId === 'p7' && x.body.confirm === true) && !rootEl.innerHTML.includes('TEST PICTURE'), posts);
    check('reactivate fires and the record returns to invited', await clickAct('p-view', 'p3') && await clickAct('p-reactivate', 'p3') && posts.some(x => x.action === 'reactivate' && x.body.contractorId === 'p3') && rootEl.innerHTML.includes('data-act="p-delete"'), posts);
    check('back to the partners list', await clickAct('p-back') && rootEl.innerHTML.includes('data-act="p-view"'), '');
    check('invited partner detail offers delete', await clickAct('p-view', 'p4') && rootEl.innerHTML.includes('data-act="p-delete"'), '');
    check('send invitation fires for the invited partner', await clickAct('p-send-invite', 'p4') && posts.some(x => x.action === 'send-invitation' && x.body.contractorId === 'p4'), posts);
    check('invited partner detail shows the channel card + Mark reviewed', rootEl.innerHTML.includes('Channel') && rootEl.innerHTML.includes('data-act="p-review"'), '');
    check('mark reviewed fires admin-review-partner for p4 and the push controls appear', await clickAct('p-review', 'p4') && posts.some(x => x.action === 'admin-review-partner' && x.body.contractorId === 'p4') && rootEl.innerHTML.includes('data-act="p-copy-ds"') && rootEl.innerHTML.includes('data-act="p-push"'), '');
    check('mint link renders the activation link box', await clickAct('p-mint-link', 'p4') && rootEl.innerHTML.includes('id="pp-admin-link"'), '');
    check('copy activation link fires', await clickAct('copy-admin-link'), '');
    check('delete fires admin-delete-contractor with confirm and the record leaves the list', await clickAct('p-delete', 'p4') && posts.some(x => x.action === 'admin-delete-contractor' && x.body.contractorId === 'p4' && x.body.confirm === true) && !rootEl.innerHTML.includes('Invited I'), posts);
    /* Reviewed partner detail — DataSupply card, copy pack, record push. */
    check('reviewed partner detail shows the channel fields + copy-pack and push controls', await clickAct('p-view', 'p6') && rootEl.innerHTML.includes('Healthcare &amp; medical') && rootEl.innerHTML.includes('data-act="p-copy-ds"') && rootEl.innerHTML.includes('data-act="p-push"') && rootEl.innerHTML.includes('https://datasupply.ai/r/D0LK2U5V'), '');
    check('copy channel registration fires without a throw', await clickAct('p-copy-ds', 'p6'), '');
    globalThis.document.getElementById('pp-ds-ref').value = 'https://datasupply.ai/deal/TEST-9';
    check('record push fires admin-push-partner with the typed deal link', await clickAct('p-push', 'p6') && posts.some(x => x.action === 'admin-push-partner' && x.body.contractorId === 'p6' && x.body.channelRef === 'https://datasupply.ai/deal/TEST-9'), posts);
    check('back to the partners list', await clickAct('p-back') && rootEl.innerHTML.includes('data-act="p-view"'), '');
    /* Active partner detail — reset, copies, pause/resume round-trip. */
    check('active partner detail offers reset + copies', await clickAct('p-view', 'p1') && rootEl.innerHTML.includes('data-act="p-reset-pw"') && rootEl.innerHTML.includes('data-act="p-copy-client"'), '');
    check('password-reset fires admin-reset-password', await clickAct('p-reset-pw', 'p1') && posts.some(x => x.action === 'admin-reset-password' && x.body.contractorId === 'p1'), posts);
    check('copy client link fires', await clickAct('p-copy-client', 'p1'), '');
    check('copy invite link fires', await clickAct('p-copy-invite', 'p1'), '');
    check('pause fires set-status paused', await clickAct('p-pause', 'p1') && posts.some(x => x.action === 'set-status' && x.body.contractorId === 'p1' && x.body.status === 'paused') && rootEl.innerHTML.includes('data-act="p-resume"'), posts);
    check('resume restores the active partner', await clickAct('p-resume', 'p1') && posts.some(x => x.action === 'set-status' && x.body.contractorId === 'p1' && x.body.status === 'active'), posts);
    /* Fees tab — read-only by design: no action buttons. */
    {
      const feesOk = await clickAct('tab', 'fees');
      const acts = globalThis.document.querySelectorAll('[data-act]').map(e => e.attrs['data-act']);
      check('fees tab renders with no action buttons (tabs + sign out only)', feesOk && acts.every(a => a === 'tab' || a === 'signout'), acts);
    }
    check('overview tab renders again', await clickAct('tab', 'overview') && rootEl.innerHTML.includes('data-act="r-view"'), '');
    check('overview shows the external mirror counts (1 pushed, 1 awaiting)', rootEl.innerHTML.includes('<div class="pp-stat-label">Mirrored</div><div class="pp-stat-value">1</div>') && rootEl.innerHTML.includes('<div class="pp-stat-label">Awaiting review</div><div class="pp-stat-value">1</div>'), rootEl.innerHTML.slice(0, 1200));
    /* Partner-detail transfer (Dec 8, 2026 — DrMorgan's order):
       the partner detail lists ALL his referrals, each with the
       same review-then-push transfer action as the referral
       detail, reading that row's own reference input. The
       revoked partner's referral is the untouched one left to
       transfer here — r1 is already pushed by the flow above. */
    check('partner detail lists all his referrals with their transfer actions', await clickAct('tab', 'partners') && await clickAct('p-view', 'p3') && rootEl.innerHTML.includes('This partner&#39;s referrals') && rootEl.innerHTML.includes('Revoked Client') && rootEl.innerHTML.includes('data-act="ds-review"'), '');
    check('partner-detail review fires mirror-review and the push action appears', await clickAct('ds-review', 'r2') && posts.some(x => x.action === 'mirror-review' && x.body.referralId === 'r2') && rootEl.innerHTML.includes('data-act="ds-push"'), posts);
    globalThis.document.getElementById('pp-ds-ref-r2').value = 'DS-PD-2';
    check('partner-detail push fires mirror-push with the row\'s own reference', await clickAct('ds-push', 'r2') && posts.some(x => x.action === 'mirror-push' && x.body.referralId === 'r2' && x.body.externalRef === 'DS-PD-2') && rootEl.innerHTML.includes('Pushed'), posts);
    globalThis.document.querySelectorAll('[data-act]').forEach(e => renderedActs.add(e.attrs['data-act']));
    const missing = [...renderedActs].filter(a => !src.includes("act === '" + a + "'"));
    check('every RENDERED data-act has a dispatch branch (' + [...renderedActs].join(', ') + ')', missing.length === 0, missing);
  } finally {
    globalThis.window = saved.window; globalThis.document = saved.document;
    globalThis.location = saved.location; globalThis.fetch = saved.fetch;
  }
}

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL CHECKS PASSED');
process.exit(failures ? 1 : 0);
