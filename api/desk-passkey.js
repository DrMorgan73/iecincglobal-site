/* IEC Suite Desk passkey (WebAuthn) — Dec 13, 2026 standard:
   passkey (Face / fingerprint) sign-in, password fallback stays
   on api/desk-login.js. Registration requires a live Desk
   session (password sign-in first, then set up the passkey from
   inside the Suite); sign-in is discoverable-credential based
   and mints the same desk_session cookie as password sign-in.
   No seed credential is changed; no PHI. */
import crypto from 'node:crypto';
import { rpIdForHost, mintChallenge, verifyChallengeToken, verifyRegistration, verifyAssertion, registrationOptions, loginOptions, unb64u } from './_passkey.js';
import { savePasskey, getPasskey, listPasskeyIds, touchPasskey, passkeyDbConfigured } from './_passkey-store.js';
import { sessionCookie } from './_desk-auth.js';

const json = (res, obj, status = 200, headers = {}) => {
  res.status(status).setHeader('content-type', 'application/json');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(obj));
};

function deskUserFromSession(req) {
  const secret = process.env.DESK_SESSION_SECRET || '';
  if (!secret) return null;
  const m = String(req.headers.cookie || '').match(/(?:^|; )desk_session=([^;]*)/);
  if (!m) return null;
  const parts = decodeURIComponent(m[1]).split('.');
  if (parts.length < 3) return null;
  const sig = parts[parts.length - 1], exp = parts[parts.length - 2];
  const user = parts.slice(0, -2).join('.');
  if (!/^\d+$/.test(exp) || Number(exp) * 1000 < Date.now()) return null;
  const expected = crypto.createHmac('sha256', secret).update(user + '.' + exp).digest('hex');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  return user;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, { ok: false, error: 'method' }, 405);
  const secret = process.env.DESK_SESSION_SECRET || '';
  const deskUser = (process.env.DESK_USER || '').trim();
  if (!secret || !deskUser || !passkeyDbConfigured()) return json(res, { ok: false, error: 'not_configured' }, 503);
  const host = req.headers.host || '';
  const rpId = rpIdForHost(host);
  const body = req.body || {};
  const action = String(body.action || '');
  try {
    if (action === 'register-options') {
      const user = deskUserFromSession(req);
      if (!user || user !== deskUser) return json(res, { ok: false, error: 'unauthorized' }, 401);
      const { challenge, token } = mintChallenge(secret, 'desk', user, 'register');
      const exclude = await listPasskeyIds('desk', user);
      return json(res, { ok: true, token, options: registrationOptions(rpId, challenge, 'desk:' + user, user, 'IEC Suite — ' + user, exclude) });
    }
    if (action === 'register-verify') {
      const user = deskUserFromSession(req);
      if (!user || user !== deskUser) return json(res, { ok: false, error: 'unauthorized' }, 401);
      const data = verifyChallengeToken(secret, body.token, 'desk', 'register');
      if (!data || data.user !== user) return json(res, { ok: false, error: 'bad_challenge' }, 401);
      const cred = verifyRegistration(
        { attestationObject: unb64u(body.attestationObject), clientDataJSON: unb64u(body.clientDataJSON) },
        data.ch, rpId);
      await savePasskey('desk', user, cred.credentialId, cred.publicKeyJwk, cred.counter);
      return json(res, { ok: true, message: 'Passkey set up. Next time, sign in with Face ID, fingerprint, or your device PIN.' });
    }
    if (action === 'login-options') {
      const { challenge, token } = mintChallenge(secret, 'desk', deskUser, 'login');
      const allow = await listPasskeyIds('desk', deskUser);
      return json(res, { ok: true, token, hasPasskey: allow.length > 0, options: loginOptions(rpId, challenge, allow) });
    }
    if (action === 'login-verify') {
      const data = verifyChallengeToken(secret, body.token, 'desk', 'login');
      if (!data) return json(res, { ok: false, error: 'bad_challenge' }, 401);
      const stored = await getPasskey(String(body.credentialId || ''));
      if (!stored || stored.scope !== 'desk' || stored.userKey !== deskUser) {
        return json(res, { ok: false, error: 'passkey_failed' }, 401);
      }
      const { counter } = verifyAssertion(
        { authenticatorData: unb64u(body.authenticatorData), clientDataJSON: unb64u(body.clientDataJSON), signature: unb64u(body.signature) },
        data.ch, rpId, stored.publicKeyJwk, stored.counter);
      await touchPasskey(stored.credentialId, counter);
      const cookie = await sessionCookie(deskUser, secret, host);
      return json(res, { ok: true }, 200, { 'Set-Cookie': cookie });
    }
    return json(res, { ok: false, error: 'unknown_action' }, 400);
  } catch (e) {
    return json(res, { ok: false, error: 'passkey_failed' }, 401);
  }
}
