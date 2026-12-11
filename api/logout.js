import { setSession } from '../lib/auth.js';

export default function handler(req, res) {
  setSession(res, '', 0);
  return res.status(200).json({ ok: true });
}
