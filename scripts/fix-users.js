const mongoose = require('mongoose');
const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('Set MONGODB_URI in your environment before running this script.');

async function fix() {
  await mongoose.connect(uri);
  const now = new Date();
  await mongoose.connection.db.collection('users').updateMany(
    { createdAt: { $exists: false } },
    { $set: { createdAt: now, updatedAt: now } }
  );
  console.log('Fixed users createdAt timestamps.');
  process.exit(0);
}

fix();

