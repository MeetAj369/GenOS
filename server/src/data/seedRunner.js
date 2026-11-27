import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabaseIfEmpty } from './seedDatabase.js';

async function run() {
  await connectDB();
  await seedDatabaseIfEmpty();
  console.log('[GenOS Seed] Completed successfully.');
  await disconnectDB();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
