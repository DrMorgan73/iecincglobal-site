// IEC Suite sign-out — Vercel Edge Function.
// Clears the `desk_session` cookie and sends the browser to the sign-in page.
// The cookie carries Domain=.iecincglobal.com since Nov 30, 2026 (Suite
// SSO), so sign-out clears BOTH the domain cookie and any legacy
// host-only variant — a Max-Age=0 on one variant never clears the other.

export const config = { runtime: 'edge' };

export default async function handler(req) {
  const url = new URL(req.url);
  const headers = new Headers({ location: '/desk/login.html' });
  headers.append('set-cookie', 'desk_session=; Path=/; Domain=.iecincglobal.com; Max-Age=0; HttpOnly; SameSite=Lax; Secure');
  headers.append('set-cookie', 'desk_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax; Secure');
  return new Response(null, { status: 302, headers });
}
