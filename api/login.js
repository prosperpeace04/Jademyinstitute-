import crypto from 'node:crypto';
import { makeToken, setSession } from '../lib/auth.js';

const hash = (s) => crypto.createHash('sha256').update(s).digest();

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const real = process.env.ADMIN_PASSWORD || '';
  if (!real || !process.env.SESSION_SECRET) {
    return res.status(500).json({ error: 'The server is not set up for admin login yet' });
  }
  const given = String((req.body && req.body.password) || '');
  if (!crypto.timingSafeEqual(hash(given), hash(real))) {
    await new Promise((r) => setTimeout(r, 800));
    return res.status(401).json({ error: 'Wrong password' });
  }
  setSession(res, makeToken());
  return res.status(200).json({ ok: true });
}
