import 'dotenv/config';
import mongoose from 'mongoose';
import connectDatabase from '../src/config/database.js';
import seed from './load-demo.js';

try {
  await connectDatabase();
  await seed(true);
} catch (error) {
  console.error('Seed failed:', error.name);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
