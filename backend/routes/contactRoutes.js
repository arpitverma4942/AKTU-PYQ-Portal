import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { contactError } from '../validators/student.js';
import ContactMessage from '../models/ContactMessage.js';

const router = Router();

router.post('/', rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, message: { message: 'Too many requests. Please try again later.' } }), async (req, res) => {
  const [name, email, message] = ['name', 'email', 'message'].map((k) => String(req.body?.[k] || '').trim());
  const problem = contactError(req.body);
  if (problem) return res.status(400).json({ message: problem });
  await ContactMessage.create({ name, email, message });
  res.status(201).json({ message: 'Message sent successfully. Thank you for contacting us!' });
});

export default router;
