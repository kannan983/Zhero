// Quick script to update all users to active status
import { db, users } from '@zhero/database';

async function fixUsers() {
  console.log('Updating all users to active status...');

  const result = await db.update(users).set({
    status: 'active',
    emailVerified: true
  }).returning();

  console.log(`Updated ${result.length} users:`);
  result.forEach(u => console.log(`  - ${u.email}: status=${u.status}, emailVerified=${u.emailVerified}`));

  process.exit(0);
}

fixUsers().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
