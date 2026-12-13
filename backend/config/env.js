import 'dotenv/config';

const required = ['JWT_SECRET', 'MONGODB_URI', 'CLIENT_URL', 'CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];

export function checkEnv() {
  const missing = required.filter((key) => !process.env[key]);
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET kam se kam 32 characters ka rakhein');
  if (missing.length) throw new Error(`.env mein yeh values missing hain: ${missing.join(', ')}`);
}
