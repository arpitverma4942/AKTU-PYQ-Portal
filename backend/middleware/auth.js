import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import Session from '../models/Session.js';
import AdminLog from '../models/AdminLog.js';
import { hashToken } from '../services/token.js';

export const log = (admin, action, recordId) =>
  AdminLog.create({ adminId: admin?._id, role: admin?.role, action, recordId }).catch((e) => console.error(e.message));

export async function requireAdmin(req, res, next) {
  try {
    const { id, sid } = jwt.verify(req.cookies.admin_token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.adminSession = await Session.findOne({ userId: id, userType: 'Admin', tokenHash: hashToken(sid) });
    req.admin = req.adminSession && (await Admin.findById(id));
  } catch {
    req.admin = null;
  }
  if (!req.admin?.isActive) return res.status(401).json({ message: 'Admin authentication required.' });
  if (req.method !== 'GET') {
    const action = `${req.method} ${req.originalUrl.split('?')[0]}`;
    res.on('finish', () => {
      const id = res.locals.recordId || req.params?.id;
      if (res.statusCode < 400) log(req.admin, action, /^[a-f0-9]{24}$/i.test(id) ? id : undefined);
    });
  }
  next();
}

export const requirePermission = (name) => (req, res, next) =>
  req.admin.role === 'superadmin' || req.admin.permissions.includes(name)
    ? next()
    : res.status(403).json({ message: 'You do not have permission for this operation.' });

export const requireSuperAdmin = (req, res, next) =>
  req.admin.role === 'superadmin' ? next() : res.status(403).json({ message: 'Super Admin privileges required.' });
