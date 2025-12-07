// Quick script to update all users to active status
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { users } from '../src/schema/index.js';

// Use DATABASE_URL or fallback to default local
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/zhero';

const pgClient = postgres(DATABASE_URL);
const db = drizzle(pgClient);

async function fixUsers() {
  console.log('Connecting to database...');
  console.log('Updating all users to active status...');

  const result = await db.update(users).set({
    status: 'active',
    emailVerified: true
  }).returning();

  console.log(`Updated ${result.length} users:`);
  result.forEach(u => console.log(`  - ${u.email}: status=${u.status}, emailVerified=${u.emailVerified}`));

  await pgClient.end();
  process.exit(0);
}

fixUsers().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
