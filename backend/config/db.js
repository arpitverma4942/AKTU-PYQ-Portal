import mongoose from 'mongoose';
import dns from 'node:dns';

// Fix for Windows / ISP DNS SRV lookup issues with MongoDB Atlas (mongodb+srv://)
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', ...dns.getServers()]);
} catch (e) {
  // Ignore fallback error if environment restricts DNS setting
}

export async function connectDB() {
  mongoose.set('sanitizeFilter', true); // Anti-NoSQL injection
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected to Atlas');
}
