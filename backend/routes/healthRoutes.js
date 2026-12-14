import { Router } from 'express';
import mongoose from 'mongoose';
import { sendEmail } from '../services/email.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({ success: true, database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

router.post('/test-email', async (req, res) => {
  const email = req.body?.email || 'arpitverma4942@gmail.com';
  try {
    await sendEmail(email, 'Test Live Email Delivery', 'https://aktu-pyq-portal.vercel.app/test');
    res.json({ success: true, message: `Email sent successfully to ${email}` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
