import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import contactRoutes from './routes/contactRoutes.js';
import { csrfProtection, rejectNestedObjects } from './middleware/security.js';
import Setting from './models/Setting.js';
import healthRoutes from './routes/healthRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import masterRoutes from './routes/masterRoutes.js';
import pyqRoutes from './routes/pyqRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
app.set('trust proxy', Number(process.env.TRUST_PROXY || 0));

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Health route before rate limiting & CSRF
app.use('/api/health', healthRoutes);

app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, message: { message: 'Too many requests. Please try again later.' } }));
app.use('/api', csrfProtection, rejectNestedObjects);

app.get('/api/announcement', async (req, res) => res.json({ value: (await Setting.findOne({ key: 'announcement' }))?.value || '' }));
app.use('/api/admin', adminRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/pyq', pyqRoutes);
app.use('/api', masterRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
