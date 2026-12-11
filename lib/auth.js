import crypto from 'node:crypto';

const COOKIE = 'jademy_admin';
const EIGHT_HOURS = 8 * 60 * 60;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error('SESSION_SECRET is not set');
  return s;
}

function sign(payload) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('hex');
}

export function makeToken() {
  const exp = String(Date.now() + EIGHT_HOURS * 1000);
  return exp + '.' + sign(exp);
}

function verifyToken(token) {
  if (!token) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(exp));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  return Number(exp) > Date.now();
}

function readCookie(req) {
  const parts = (req.headers.cookie || '').split(';').map((s) => s.trim());
  const found = parts.find((s) => s.startsWith(COOKIE + '='));
  return found ? found.slice(COOKIE.length + 1) : '';
}

export function isAdmin(req) {
  try {
    return verifyToken(readCookie(req));
  } catch {
    return false;
  }
}

export function setSession(res, token, maxAge = EIGHT_HOURS) {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`
  );
}
