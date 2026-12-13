/* IEC passkeys (WebAuthn) — Dec 13, 2026 credentials standard:
   passkey (Face / fingerprint) is the MFA standard on every
   sign-in, with password as fallback. $0: Node built-in crypto
   only, no library. Supports attestation format "none" (what
   platform authenticators — Face ID, Touch ID, Windows Hello,
   Android biometrics — return when attestation is not requested)
   with ES256 (-7) and RS256 (-257) credential keys.
   Challenges are stateless: an HMAC-signed token carries the
   challenge, scope, user and a 5-minute expiry; the client echoes
   the token back with the authenticator response. */
import crypto from 'node:crypto';

export const b64u = buf => Buffer.from(buf).toString('base64url');
export const unb64u = s => Buffer.from(String(s || ''), 'base64url');

export function rpIdForHost(host) {
  const h = String(host || '').split(':')[0].toLowerCase();
  return (h === 'iecincglobal.com' || h.endsWith('.iecincglobal.com')) ? 'iecincglobal.com' : h;
}

export function mintChallenge(secret, scope, user, purpose) {
  const ch = b64u(crypto.randomBytes(32));
  const payload = b64u(JSON.stringify({ ch, scope, user, purpose, exp: Math.floor(Date.now() / 1000) + 300 }));
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return { challenge: ch, token: payload + '.' + sig };
}

export function verifyChallengeToken(secret, token, scope, purpose) {
  try {
    const [payload, sig] = String(token || '').split('.');
    if (!payload || !sig) return null;
    const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const data = JSON.parse(unb64u(payload).toString('utf8'));
    if (data.scope !== scope || data.purpose !== purpose) return null;
    if (!data.exp || data.exp * 1000 < Date.now()) return null;
    return data;
  } catch { return null; }
}

/* Minimal CBOR decoder (maps, arrays, byte/text strings, ints,
   booleans/null) — enough for attestation objects and COSE keys. */
export function cborDecode(buf, offset = 0) {
  const first = buf[offset];
  const major = first >> 5;
  let ai = first & 0x1f;
  let pos = offset + 1;
  let arg;
  if (ai < 24) arg = ai;
  else if (ai === 24) { arg = buf[pos]; pos += 1; }
  else if (ai === 25) { arg = buf.readUInt16BE(pos); pos += 2; }
  else if (ai === 26) { arg = buf.readUInt32BE(pos); pos += 4; }
  else if (ai === 27) { arg = Number(buf.readBigUInt64BE(pos)); pos += 8; }
  else throw new Error('cbor_ai');
  if (major === 0) return { value: arg, next: pos };
  if (major === 1) return { value: -1 - arg, next: pos };
  if (major === 2) return { value: buf.subarray(pos, pos + arg), next: pos + arg };
  if (major === 3) return { value: buf.subarray(pos, pos + arg).toString('utf8'), next: pos + arg };
  if (major === 4) {
    const arr = [];
    for (let i = 0; i < arg; i++) { const r = cborDecode(buf, pos); arr.push(r.value); pos = r.next; }
    return { value: arr, next: pos };
  }
  if (major === 5) {
    const map = new Map();
    for (let i = 0; i < arg; i++) {
      const k = cborDecode(buf, pos); pos = k.next;
      const v = cborDecode(buf, pos); pos = v.next;
      map.set(k.value, v.value);
    }
    return { value: map, next: pos };
  }
  if (major === 7) {
    if (ai === 20) return { value: false, next: pos };
    if (ai === 21) return { value: true, next: pos };
    if (ai === 22) return { value: null, next: pos };
  }
  throw new Error('cbor_major');
}

function checkClientData(clientDataJSON, expectedType, expectedChallenge, rpId) {
  const cd = JSON.parse(Buffer.from(clientDataJSON).toString('utf8'));
  if (cd.type !== expectedType) throw new Error('type');
  if (cd.challenge !== expectedChallenge) throw new Error('challenge');
  if (cd.crossOrigin) throw new Error('cross_origin');
  const originHost = new URL(cd.origin).hostname.toLowerCase();
  if (!(originHost === rpId || originHost.endsWith('.' + rpId))) throw new Error('origin');
  return cd;
}

function parseAuthData(authData, rpId) {
  const buf = Buffer.from(authData);
  if (buf.length < 37) throw new Error('authdata_short');
  const rpHash = buf.subarray(0, 32);
  const expected = crypto.createHash('sha256').update(rpId).digest();
  if (!crypto.timingSafeEqual(rpHash, expected)) throw new Error('rpid');
  const flags = buf[32];
  if (!(flags & 0x01)) throw new Error('no_user_presence');
  const counter = buf.readUInt32BE(33);
  return { buf, flags, counter };
}

function coseToJwk(cose) {
  const kty = cose.get(1), alg = cose.get(3);
  if (kty === 2 && alg === -7) { /* EC2 P-256 */
    return { kty: 'EC', crv: 'P-256', x: b64u(cose.get(-2)), y: b64u(cose.get(-3)), alg: 'ES256' };
  }
  if (kty === 3 && alg === -257) { /* RSA */
    return { kty: 'RSA', n: b64u(cose.get(-1)), e: b64u(cose.get(-2)), alg: 'RS256' };
  }
  throw new Error('unsupported_key');
}

/* Verify a registration response; returns { credentialId, publicKeyJwk, counter }. */
export function verifyRegistration({ attestationObject, clientDataJSON }, expectedChallenge, rpId) {
  checkClientData(clientDataJSON, 'webauthn.create', expectedChallenge, rpId);
  const att = cborDecode(Buffer.from(attestationObject)).value;
  if (!(att instanceof Map) || att.get('fmt') !== 'none') throw new Error('fmt');
  const { buf, flags, counter } = parseAuthData(att.get('authData'), rpId);
  if (!(flags & 0x40)) throw new Error('no_attested_data');
  const credIdLen = buf.readUInt16BE(53);
  const credentialId = buf.subarray(55, 55 + credIdLen);
  const cose = cborDecode(buf, 55 + credIdLen).value;
  return { credentialId: b64u(credentialId), publicKeyJwk: coseToJwk(cose), counter };
}

/* Verify a sign-in assertion against the stored JWK. User
   verification (Face / fingerprint / device PIN) is required —
   that is the MFA standard; a bare touch is not enough. */
export function verifyAssertion({ authenticatorData, clientDataJSON, signature }, expectedChallenge, rpId, publicKeyJwk, storedCounter) {
  checkClientData(clientDataJSON, 'webauthn.get', expectedChallenge, rpId);
  const { flags, counter } = parseAuthData(authenticatorData, rpId);
  if (!(flags & 0x04)) throw new Error('no_user_verification');
  if (storedCounter > 0 && counter > 0 && counter <= storedCounter) throw new Error('counter_replay');
  const clientHash = crypto.createHash('sha256').update(Buffer.from(clientDataJSON)).digest();
  const signed = Buffer.concat([Buffer.from(authenticatorData), clientHash]);
  const key = crypto.createPublicKey({ key: publicKeyJwk, format: 'jwk' });
  let ok;
  if (publicKeyJwk.kty === 'EC') {
    ok = crypto.verify('sha256', signed, { key, dsaEncoding: 'der' }, Buffer.from(signature));
  } else {
    ok = crypto.verify('sha256', signed, { key, padding: crypto.constants.RSA_PKCS1_PADDING }, Buffer.from(signature));
  }
  if (!ok) throw new Error('signature');
  return { counter };
}

export function registrationOptions(rpId, challenge, userId, userName, displayName, excludeIds) {
  return {
    challenge, rp: { id: rpId, name: 'IEC, Inc.' },
    user: { id: b64u(Buffer.from(String(userId))), name: userName, displayName: displayName || userName },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: { residentKey: 'preferred', userVerification: 'required' },
    attestation: 'none', timeout: 300000,
    excludeCredentials: (excludeIds || []).map(id => ({ type: 'public-key', id }))
  };
}

export function loginOptions(rpId, challenge, allowIds) {
  return {
    challenge, rpId, timeout: 300000, userVerification: 'required',
    allowCredentials: (allowIds || []).map(id => ({ type: 'public-key', id }))
  };
}
