import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seed.js';

try {
  await connectDB();
  const result = await seedDatabase({ forceReset: process.argv.includes('--reset') });
  console.log('Seed result:', result);
} catch (error) {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
