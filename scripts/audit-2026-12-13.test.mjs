/* Guard tests — Dec 13, 2026 audit (Desk + Partner Portal +
   data-network pages). Run: node scripts/audit-2026-12-13.test.mjs
   No network, no real database, no email. */
import fs from 'node:fs';
import crypto from 'node:crypto';

let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) { pass++; } else { fail++; console.log('FAIL', name); } };
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

/* ---- credentials standard: eye + forgot + passkey, password fallback ---- */
const deskLogin = read('desk/login.html');
ok('desk eye', deskLogin.includes('id="pwEye"') && deskLogin.includes('Show password'));
ok('desk forgot', deskLogin.includes('Forgot your password?') && deskLogin.includes('/api/desk-recover'));
ok('desk passkey button', deskLogin.includes('id="passkeyGo"') && deskLogin.includes('/api/desk-passkey'));
ok('desk password fallback', deskLogin.includes('type="password"') && deskLogin.includes('/api/desk-login'));
const deskJs = read('desk/desk.js');
ok('desk passkey setup in Suite', deskJs.includes('passkey-setup') && deskJs.includes('register-options'));
const appJs = read('partners/app.js');
ok('partner eye', appJs.includes('data-pw-eye') && appJs.includes("t('show_pw')"));
ok('partner forgot', appJs.includes('pp-forgot-toggle') && appJs.includes('forgot-password'));
ok('partner passkey sign-in', appJs.includes('pp-passkey-login') && appJs.includes('passkey-login-verify'));
ok('partner passkey setup in Settings', appJs.includes('pp-passkey-setup') && appJs.includes('passkey-register-verify'));
ok('partner password fallback', appJs.includes("action: 'login'"));
for (const shell of ['partners/index.html', 'partners/signin.html', 'es/partners/index.html', 'es/partners/signin.html']) {
  ok(shell + ' loads passkey client', read(shell).includes('/assets/passkey-client.js'));
}

/* ---- passkey crypto: synthetic authenticator round-trip ---- */
process.env.DESK_USER = 'DrMorgan';
process.env.DESK_SESSION_SECRET = 'test-secret';
const { mintChallenge, verifyChallengeToken, verifyRegistration, verifyAssertion, rpIdForHost, b64u } =
  await import('../api/_passkey.js');
ok('rpId desk host', rpIdForHost('www.iecincglobal.com') === 'iecincglobal.com');
ok('rpId partners host', rpIdForHost('partners.iecincglobal.com') === 'iecincglobal.com');

/* Minimal CBOR encoder for the synthetic attestation. */
function cbor(v) {
  if (typeof v === 'number') {
    if (v >= 0) return v < 24 ? Buffer.from([v]) : Buffer.from([0x18, v]);
    const n = -1 - v; return n < 24 ? Buffer.from([0x20 | n]) : Buffer.from([0x38, n]);
  }
  if (typeof v === 'string') { const b = Buffer.from(v); return Buffer.concat([Buffer.from([0x60 | b.length]), b]); }
  if (Buffer.isBuffer(v)) {
    const head = v.length < 24 ? Buffer.from([0x40 | v.length]) : Buffer.from([0x58, v.length]);
    return Buffer.concat([head, v]);
  }
  if (v instanceof Map) {
    const parts = [Buffer.from([0xa0 | v.size])];
    for (const [k, val] of v) parts.push(cbor(k), cbor(val));
    return Buffer.concat(parts);
  }
  throw new Error('cbor test encoder');
}
const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
const jwk = publicKey.export({ format: 'jwk' });
const credId = crypto.randomBytes(16);
const rpHash = crypto.createHash('sha256').update('iecincglobal.com').digest();
const cose = cbor(new Map([[1, 2], [3, -7], [-1, 1],
  [-2, Buffer.from(jwk.x, 'base64url')], [-3, Buffer.from(jwk.y, 'base64url')]]));
const authDataReg = Buffer.concat([rpHash, Buffer.from([0x45]), Buffer.from([0, 0, 0, 1]),
  Buffer.alloc(16), Buffer.from([0, credId.length]), credId, cose]);
const { challenge, token } = mintChallenge('test-secret', 'desk', 'DrMorgan', 'register');
ok('challenge token verifies', !!verifyChallengeToken('test-secret', token, 'desk', 'register'));
ok('challenge token scope-bound', !verifyChallengeToken('test-secret', token, 'partner', 'register'));
const clientDataReg = Buffer.from(JSON.stringify(
  { type: 'webauthn.create', challenge, origin: 'https://www.iecincglobal.com', crossOrigin: false }));
const attObj = cbor(new Map([['fmt', 'none'], ['attStmt', new Map()], ['authData', authDataReg]]));
const reg = verifyRegistration({ attestationObject: attObj, clientDataJSON: clientDataReg }, challenge, 'iecincglobal.com');
ok('registration credential id', reg.credentialId === b64u(credId));
ok('registration ES256 jwk', reg.publicKeyJwk.kty === 'EC' && reg.publicKeyJwk.x === jwk.x);

const loginCh = mintChallenge('test-secret', 'desk', 'DrMorgan', 'login');
const authDataGet = Buffer.concat([rpHash, Buffer.from([0x05]), Buffer.from([0, 0, 0, 2])]);
const clientDataGet = Buffer.from(JSON.stringify(
  { type: 'webauthn.get', challenge: loginCh.challenge, origin: 'https://partners.iecincglobal.com', crossOrigin: false }));
const signed = Buffer.concat([authDataGet, crypto.createHash('sha256').update(clientDataGet).digest()]);
const signature = crypto.sign('sha256', signed, { key: privateKey, dsaEncoding: 'der' });
const assertion = verifyAssertion(
  { authenticatorData: authDataGet, clientDataJSON: clientDataGet, signature },
  loginCh.challenge, 'iecincglobal.com', reg.publicKeyJwk, reg.counter);
ok('assertion verifies with UV', assertion.counter === 2);
let rejected = false;
try {
  verifyAssertion({ authenticatorData: authDataGet, clientDataJSON: clientDataGet, signature },
    'wrong-challenge', 'iecincglobal.com', reg.publicKeyJwk, 1);
} catch { rejected = true; }
ok('assertion wrong challenge rejected', rejected);
rejected = false;
const authDataNoUv = Buffer.concat([rpHash, Buffer.from([0x01]), Buffer.from([0, 0, 0, 3])]);
const signedNoUv = Buffer.concat([authDataNoUv, crypto.createHash('sha256').update(clientDataGet).digest()]);
try {
  verifyAssertion({ authenticatorData: authDataNoUv, clientDataJSON: clientDataGet,
    signature: crypto.sign('sha256', signedNoUv, { key: privateKey, dsaEncoding: 'der' }) },
    loginCh.challenge, 'iecincglobal.com', reg.publicKeyJwk, 2);
} catch { rejected = true; }
ok('assertion without user verification rejected', rejected);

/* ---- desk-passkey endpoint: unauth register 401, login-options shape ---- */
const { __setPasskeyTransport } = await import('../api/_passkey-store.js');
const store = new Map();
__setPasskeyTransport(async (query, params) => {
  const q = query.replace(/\s+/g, ' ');
  if (/^CREATE TABLE/.test(q)) return { rows: [] };
  if (/^INSERT INTO passkey_credential/.test(q)) {
    store.set(params[0], { credential_id: params[0], scope: params[1], user_key: params[2], public_key: params[3], counter: params[4] });
    return { rows: [] };
  }
  if (/WHERE credential_id=\$1/.test(q)) { const r = store.get(params[0]); return { rows: r ? [r] : [] }; }
  if (/WHERE scope=\$1/.test(q)) return { rows: [...store.values()].filter(r => r.scope === params[0] && r.user_key === params[1]) };
  if (/^UPDATE passkey_credential/.test(q)) return { rows: [] };
  return { rows: [] };
});
const deskPasskey = (await import('../api/desk-passkey.js')).default;
function mockRes() {
  return { statusCode: 0, headers: {}, body: '',
    status(c) { this.statusCode = c; return this; },
    setHeader(k, v) { this.headers[k] = v; },
    end(b) { this.body = b || ''; } };
}
let res = mockRes();
await deskPasskey({ method: 'POST', headers: { host: 'www.iecincglobal.com' }, body: { action: 'register-options' } }, res);
ok('desk passkey register unauth 401', res.statusCode === 401);
res = mockRes();
await deskPasskey({ method: 'POST', headers: { host: 'www.iecincglobal.com' }, body: { action: 'login-options' } }, res);
ok('desk passkey login-options 200', res.statusCode === 200 && JSON.parse(res.body).options.userVerification === 'required');
res = mockRes();
await deskPasskey({ method: 'GET', headers: { host: 'www.iecincglobal.com' }, body: {} }, res);
ok('desk passkey GET 405', res.statusCode === 405);

/* ---- no dead buttons / href="#" on audited surfaces ---- */
const surfaces = ['desk/login.html', 'desk/documents.html', 'data-network.html', 'data-faq.html',
  'for-buyers.html', 'how-licensing-works.html', 'partners/index.html', 'partners/signin.html',
  'partners/sign.html', 'partners/register.html'];
for (const f of surfaces) {
  const t = read(f);
  ok(f + ' no href=#', !/href=["']#["']/.test(t) && !t.includes('javascript:void'));
  ok(f + ' mobile viewport', t.includes('name="viewport"'));
}
ok('partners app no href=#', !/href=\\?["']#\\?["']/.test(appJs));

/* ---- data pages: short, equal, no repeated paragraphs ---- */
const dataPages = ['data-network.html', 'data-faq.html', 'for-buyers.html', 'how-licensing-works.html'];
const counts = {};
const seenPara = new Map();
for (const f of dataPages) {
  let t = read(f).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<footer[\s\S]*?<\/footer>/g, ''); /* footer is site chrome, not page content */
  counts[f] = t.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  for (const m of t.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) {
    const s = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (s.length > 80) {
      if (seenPara.has(s) && seenPara.get(s) !== f) ok('no repeated paragraph: ' + s.slice(0, 60), false);
      seenPara.set(s, f);
    }
  }
}
const vals = Object.values(counts);
ok('data pages short (<=1200 words) ' + JSON.stringify(counts), vals.every(v => v <= 1200));
ok('data pages equal-ish (max/min <= 1.35)', Math.max(...vals) / Math.min(...vals) <= 1.35);
ok('data-network links to licensing fact page', read('data-network.html').includes('href="how-licensing-works.html"'));

/* ---- public hygiene: BPC never public, no CURA6 prices, no provisioning.js ---- */
for (const f of [...dataPages, 'index.html', 'welcome.html', 'healthcare.html', 'services.html']) {
  const t = read(f);
  ok(f + ' no Boston Pain', !/Boston Pain/i.test(t));
  ok(f + ' no CURA6 price', !/CURA6[^<]{0,60}\$\d/.test(t));
}
ok('no provisioning.js in repo', !fs.existsSync(new URL('../provisioning.js', import.meta.url)) &&
  !fs.existsSync(new URL('../api/provisioning.js', import.meta.url)));

/* ---- Desk Documents still wired ---- */
const docs = read('desk/documents.html');
ok('documents upload wired', docs.includes("fetch('/api/desk-docs'") && docs.includes('type="file"'));
ok('documents list/download/delete wired', docs.includes('desk-docs?dl=') && docs.includes("method: 'DELETE'"));
const deskDocsApi = read('api/desk-docs.js');
ok('desk-docs unauth 401 in code', deskDocsApi.includes("error: 'auth' }, 401"));

/* ---- partner sign gate intact (Door 1 / Door 2 markers) ---- */
const contractors = read('api/contractors.js');
for (const marker of ["action === 'sign-start'", "action === 'sign-cnda'", "action === 'sign-agreement'",
  "action === 'sign-complete'", "action === 'admin-register-partner'", 'signatures_outstanding']) {
  ok('sign gate marker ' + marker, contractors.includes(marker));
}

console.log(`\naudit-2026-12-13: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
