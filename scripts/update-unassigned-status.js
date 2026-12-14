const mongoose = require('mongoose');
const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('Set MONGODB_URI in your environment before running this script.');

async function update() {
  await mongoose.connect(uri);
  const res = await mongoose.connection.db.collection('clientleads').updateMany(
    { assignedIntern: 'Unassigned' },
    { $set: { status: 'UNASSIGNED', updatedAt: new Date() } }
  );
  console.log(`Updated ${res.modifiedCount} unassigned leads to status: 'UNASSIGNED'`);

  const stagesCount = await mongoose.connection.db.collection('clientleads').aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]).toArray();
  console.log('Current stages breakdown in DB:', stagesCount);

  await mongoose.disconnect();
  process.exit(0);
}

update().catch(err => {
  console.error(err);
  process.exit(1);
});
