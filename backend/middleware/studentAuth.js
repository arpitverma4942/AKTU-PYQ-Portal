import jwt from 'jsonwebtoken';
import Student from '../models/Student.js';
import Session from '../models/Session.js';
import { hashToken } from '../services/token.js';

export async function findStudent(req) {
  if (!req.cookies.student_token) return null;
  let data;
  try {
    data = jwt.verify(req.cookies.student_token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
  const session = await Session.findOne({ userId: data.id, userType: 'Student', tokenHash: hashToken(data.sid) });
  const student = session && (await Student.findById(data.id));
  return student?.isActive ? { student, session } : null;
}

export async function requireStudent(req, res, next) {
  const found = await findStudent(req);
  if (!found) return res.status(401).json({ message: 'Student login required.' });
  Object.assign(req, found);
  next();
}
