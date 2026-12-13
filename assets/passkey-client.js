/* IEC passkey client (WebAuthn) — shared by Desk sign-in, the
   Suite shell (passkey setup) and the Partner Portal. Converts
   the server's base64url options to ArrayBuffers and the
   authenticator's response back to base64url JSON. */
(function () {
  function unb64u(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s), buf = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return buf.buffer;
  }
  function b64u(buf) {
    var bytes = new Uint8Array(buf), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  window.iecPasskey = {
    supported: function () {
      return !!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.get);
    },
    create: function (options) {
      var o = JSON.parse(JSON.stringify(options));
      o.challenge = unb64u(o.challenge);
      o.user.id = unb64u(o.user.id);
      (o.excludeCredentials || []).forEach(function (c) { c.id = unb64u(c.id); });
      return navigator.credentials.create({ publicKey: o }).then(function (cred) {
        return {
          credentialId: b64u(cred.rawId),
          attestationObject: b64u(cred.response.attestationObject),
          clientDataJSON: b64u(cred.response.clientDataJSON)
        };
      });
    },
    get: function (options) {
      var o = JSON.parse(JSON.stringify(options));
      o.challenge = unb64u(o.challenge);
      (o.allowCredentials || []).forEach(function (c) { c.id = unb64u(c.id); });
      return navigator.credentials.get({ publicKey: o }).then(function (cred) {
        return {
          credentialId: b64u(cred.rawId),
          authenticatorData: b64u(cred.response.authenticatorData),
          clientDataJSON: b64u(cred.response.clientDataJSON),
          signature: b64u(cred.response.signature)
        };
      });
    }
  };
})();
