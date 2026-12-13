import 'dotenv/config';
import mongoose from 'mongoose';
import dns from 'node:dns';
import bcrypt from 'bcryptjs';
import Admin from '../models/Admin.js';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1', ...dns.getServers()]);
} catch (e) {
  // Ignore fallback error
}

const { SUPERADMIN_EMAIL: email, SUPERADMIN_PASSWORD: password, MONGODB_URI } = process.env;
if (!email || !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(password || '')) {
  console.error('.env file must contain valid email and strong password (8+ chars, A-Z, a-z, 0-9, symbol)');
  process.exit(1);
}

await mongoose.connect(MONGODB_URI);
if (await Admin.exists({ role: 'superadmin' })) console.log('Super Admin already exists in MongoDB Atlas.');
else {
  await Admin.create({ name: 'Super Admin', email, role: 'superadmin', passwordHash: await bcrypt.hash(password, 12) });
  console.log('Super Admin created successfully in MongoDB Atlas.');
}
await mongoose.disconnect();
