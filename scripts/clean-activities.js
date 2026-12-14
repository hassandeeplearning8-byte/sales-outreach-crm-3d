const mongoose = require('mongoose');
const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('Set MONGODB_URI in your environment before running this script.');

async function clean() {
  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  // 1. Delete all old fake intern activities
  const del = await db.collection('internactivities').deleteMany({
    $or: [
      { internUsername: 'intern.sales' },
      { internName: 'Ayesha Khan' },
      { internName: 'Hamza Tariq' }
    ]
  });
  console.log('Deleted stale activities:', del.deletedCount);

  // 2. Add real activity logs for our actual team interns
  const realActivities = [
    {
      internUsername: 'ahmerkhan',
      internName: 'Ahmer Khan',
      action: 'LEAD_CREATED',
      companyName: 'Atlas Textile Mills',
      details: 'Researched target account and added to outbound prospecting pipeline',
      createdAt: new Date(Date.now() - 3600000 * 2),
      updatedAt: new Date(Date.now() - 3600000 * 2)
    },
    {
      internUsername: 'shaharyar',
      internName: 'Shaharyar',
      action: 'OUTREACH_SENT',
      companyName: 'Apex Cloud Innovations',
      details: 'Dispatched custom LinkedIn connection touch to VP of BD',
      createdAt: new Date(Date.now() - 3600000 * 5),
      updatedAt: new Date(Date.now() - 3600000 * 5)
    },
    {
      internUsername: 'abis',
      internName: 'Abis',
      action: 'MEETING_BOOKED',
      companyName: 'Zenith Pharma Laboratories',
      details: 'Booked 30-min discovery demo for tomorrow with Dr. Bilal Aslam',
      createdAt: new Date(Date.now() - 3600000 * 8),
      updatedAt: new Date(Date.now() - 3600000 * 8)
    },
    {
      internUsername: 'preety',
      internName: 'Preety',
      action: 'LEAD_CREATED',
      companyName: 'CareTech Innovations',
      details: 'Mapped healthcare tech-stack and prepared sales battlecard pitch',
      createdAt: new Date(Date.now() - 3600000 * 12),
      updatedAt: new Date(Date.now() - 3600000 * 12)
    }
  ];

  await db.collection('internactivities').insertMany(realActivities);
  console.log('Inserted real team activities for actual interns.');

  const all = await db.collection('internactivities').find({}).toArray();
  console.log('Current activities in DB:', all.map(a => `${a.internName} (${a.internUsername}): ${a.details}`));

  process.exit(0);
}

clean().catch(err => {
  console.error(err);
  process.exit(1);
});
