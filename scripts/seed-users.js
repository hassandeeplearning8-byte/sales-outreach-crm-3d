const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('Set MONGODB_URI in your environment before running this script.');

async function main() {
  console.log('Connecting to Atlas...');
  await mongoose.connect(uri);
  console.log('Connected successfully!');

  const db = mongoose.connection.db;

  // 1. Remove old accounts sales.admin and intern.sales
  const del = await db.collection('users').deleteMany({
    $or: [
      { username: 'sales.admin' },
      { username: 'intern.sales' },
      { email: 'admin@salesoutreach.ai' },
      { email: 'intern.sales@salesoutreach.ai' }
    ]
  });
  console.log('Deleted old demo accounts:', del.deletedCount);

  // 2. Insert new accounts
  const accounts = [
    { username: 'admin', email: 'admin@datacrumbs.org', pass: 'admin@datacrumbs.org', role: 'ADMIN' },
    { username: 'ahmerkhan', email: 'ahmerkhan@datacrumbs.org', pass: 'ahmerkhan@datacrumbs.org', role: 'VIEWER' },
    { username: 'shaharyar', email: 'shaharyar@datacrumbs.org', pass: 'shaharyar@datacrumbs.org', role: 'VIEWER' },
    { username: 'abis', email: 'abis@datacrumbs.org', pass: 'abis@datacrumbs.org', role: 'VIEWER' },
    { username: 'preety', email: 'preety@datacrumbs.org', pass: 'preety@datacrumbs.org', role: 'VIEWER' },
  ];

  for (const acc of accounts) {
    const hashed = await bcrypt.hash(acc.pass, 12);
    const now = new Date();
    await db.collection('users').updateOne(
      { email: acc.email },
      {
        $set: {
          username: acc.username,
          email: acc.email,
          password: hashed,
          role: acc.role,
          updatedAt: now
        },
        $setOnInsert: { createdAt: now }
      },
      { upsert: true }
    );
    console.log('Saved user:', acc.email, '| Role:', acc.role);
  }

  const all = await db.collection('users').find({}).toArray();
  console.log('All current users in DB:');
  all.forEach(u => console.log(' ->', u.username, '|', u.email, '| Role:', u.role));
  await mongoose.disconnect();
  console.log('Done!');
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
