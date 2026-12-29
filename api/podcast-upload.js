// Podcast Mixer cloud save: session-gated Vercel Blob client-upload token.
// Large takes upload browser -> Blob directly (no 4.5MB function limit).
import { handleUpload } from '@vercel/blob/client';
import crypto from 'node:crypto';

function getCookie(header, name) {
  if (!header) return null;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    if (part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}
function validSession(value) {
  const secret = process.env.DESK_SESSION_SECRET;
  if (!secret || typeof value !== 'string') return false;
  const parts = value.split('.');
  if (parts.length !== 3) return false;
  const [user, exp, sig] = parts;
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(user) || !/^\d+$/.test(exp)) return false;
  if (Number(exp) * 1000 < Date.now()) return false;
  const expected = crypto.createHmac('sha256', secret).update(user + '.' + exp).digest('hex');
  return sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const json = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!validSession(getCookie(req.headers.cookie, 'desk_session'))) throw new Error('auth');
        if (!pathname.startsWith('podcast-takes/')) throw new Error('bad_path');
        return { allowedContentTypes: ['video/mp4', 'video/webm', 'audio/webm', 'audio/mp4', 'audio/ogg', 'application/octet-stream'], addRandomSuffix: false };
      },
      onUploadCompleted: async () => {},
    });
    return res.status(200).json(json);
  } catch (e) {
    return res.status(400).json({ error: String((e && e.message) || e) });
  }
}
