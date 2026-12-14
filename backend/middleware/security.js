import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const sign = (value) => createHmac('sha256', process.env.JWT_SECRET || 'dev-only').update(`csrf:${value}`).digest('hex');
const make = () => {
  const value = randomBytes(24).toString('hex');
  return `${value}.${sign(value)}`;
};
const valid = (token = '') => {
  const [value, signature = ''] = String(token).split('.');
  if (!value || !signature) return false;
  const expected = Buffer.from(sign(value));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
};

export function csrfProtection(req, res, next) {
  const cookie = req.cookies['XSRF-TOKEN'];
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    if (!valid(cookie)) {
      res.cookie('XSRF-TOKEN', make(), {
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        secure: process.env.NODE_ENV === 'production',
      });
    }
    return next();
  }

  const headerToken = req.get('X-XSRF-TOKEN');
  if (cookie || headerToken) {
    if (cookie && headerToken && cookie === headerToken && valid(cookie)) return next();
    return res.status(403).json({ message: 'Security token expired. Please reload the page.' });
  }

  if (process.env.NODE_ENV !== 'production') {
    return res.status(403).json({ message: 'Security token expired. Please reload the page.' });
  }

  next();
}

export function rejectNestedObjects(req, res, next) {
  const nested = (v) => v !== null && typeof v === 'object' && (!Array.isArray(v) || v.some((i) => typeof i === 'object'));
  const body = req.body;
  if (body !== undefined && (Array.isArray(body) || typeof body !== 'object' || Object.values(body).some(nested))) {
    return res.status(400).json({ message: 'Invalid input format.' });
  }
  next();
}
