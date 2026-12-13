import { checkEnv } from './config/env.js';
import { connectDB } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';
import app from './app.js';

try {
  checkEnv();
  configureCloudinary();
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server: http://localhost:${port}`));
} catch (error) {
  console.error('Server start nahi hua:', error.message);
  process.exit(1);
}
