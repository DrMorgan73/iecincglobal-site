/* Local test suite for the desk_session cookie host rule + middleware
   session parsing (Dec 5, 2026 fix):
     - api/desk-login.js sets Domain=.iecincglobal.com only on
       iecincglobal.com hosts; on any other host (e.g. *.vercel.app)
       the cookie is host-only, so the browser accepts it.
     - api/_desk-auth.js sessionCookie() follows the same rule.
     - middleware.js parses the session cookie from the right, so a
       username containing dots/@ (accepted by login) still validates.
   No database (store unconfigured → env credential governs), no network.
   Run: node scripts/desk-login-cookie.test.mjs   (exit 1 on failure) */

process.env.DESK_USER = 'dr.morgan@test'; // dotted + @ username on purpose
process.env.DESK_PASS = 'env-password-123';
process.env.DESK_SESSION_SECRET = 'test-secret-for-cookie-suite';
delete process.env.QUESTIONNAIRE_DATABASE_URL;

const login = (await import('../api/desk-login.js')).default;
const middleware = (await import('../middleware.js')).default;
const { sessionCookie } = await import('../api/_desk-auth.js');

let passed = 0, failed = 0;
const check = (name, cond) => {
  if (cond) { passed++; console.log('  ok  ' + name); }
  else { failed++; console.log('  FAIL  ' + name); }
};

const postLogin = (host) => login(new Request(`https://${host}/api/desk-login`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ username: process.env.DESK_USER, password: process.env.DESK_PASS })
}));

/* ---- login cookie: Domain only on iecincglobal.com hosts ---- */
{
  const r = await postLogin('iecincglobal.com');
  const c = r.headers.get('set-cookie') || '';
  check('login on iecincglobal.com → 200', r.status === 200);
  check('login on iecincglobal.com → Domain=.iecincglobal.com', c.includes('Domain=.iecincglobal.com'));
  check('login cookie keeps HttpOnly + Secure + SameSite=Lax + Path=/ + 7d',
    c.includes('HttpOnly') && c.includes('Secure') && c.includes('SameSite=Lax') &&
    c.includes('Path=/') && c.includes('Max-Age=604800'));
}
{
  const r = await postLogin('partners.iecincglobal.com');
  const c = r.headers.get('set-cookie') || '';
  check('login on partners.iecincglobal.com → Domain=.iecincglobal.com (SSO kept)',
    r.status === 200 && c.includes('Domain=.iecincglobal.com'));
}
{
  const r = await postLogin('iecincglobal-site.vercel.app');
  const c = r.headers.get('set-cookie') || '';
  check('login on vercel.app host → 200', r.status === 200);
  check('login on vercel.app host → NO Domain attribute (host-only cookie)',
    !/;\s*Domain=/.test(c));
  check('login on vercel.app host → still a desk_session cookie', c.startsWith('desk_session=dr.morgan@test.'));
}

/* ---- shared sessionCookie helper follows the same rule ---- */
{
  const onMain = await sessionCookie('dr.morgan@test', process.env.DESK_SESSION_SECRET, 'iecincglobal.com');
  const onVercel = await sessionCookie('dr.morgan@test', process.env.DESK_SESSION_SECRET, 'iecincglobal-site.vercel.app');
  check('sessionCookie(iecincglobal.com) → Domain present', onMain.includes('Domain=.iecincglobal.com'));
  check('sessionCookie(vercel.app) → no Domain', !/;\s*Domain=/.test(onVercel));
}

/* ---- middleware accepts the dotted-username session (parse from right) ---- */
const deskReq = (cookieValue) => new Request('https://iecincglobal-site.vercel.app/desk/vault.html', {
  headers: cookieValue ? { cookie: 'desk_session=' + cookieValue } : {}
});
{
  const r = await postLogin('iecincglobal-site.vercel.app');
  const value = (r.headers.get('set-cookie') || '').split(';')[0].slice('desk_session='.length);
  check('middleware: dotted-username session passes the gate (no redirect)',
    (await middleware(deskReq(value))) === undefined);
  const tampered = value.slice(0, -1) + (value.endsWith('0') ? '1' : '0');
  const bad = await middleware(deskReq(tampered));
  check('middleware: tampered signature → redirect to login',
    bad && bad.status >= 300 && bad.status < 400 &&
    (bad.headers.get('location') || '').includes('/desk/login.html'));
  const noCookie = await middleware(deskReq(null));
  check('middleware: no cookie → redirect to login',
    noCookie && noCookie.status >= 300 && noCookie.status < 400);
}

console.log(`\ndesk-login-cookie: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
