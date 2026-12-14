const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('Set MONGODB_URI in your environment before running this script.');

async function seed() {
  await mongoose.connect(uri);
  console.log('Connected to Atlas.');
  
  const db = mongoose.connection.db;
  
  // 1. Users
  const usersColl = db.collection('users');
  const hAdmin = await bcrypt.hash('sales123', 12);
  const hIntern = await bcrypt.hash('sales123', 12);
  
  await usersColl.updateOne(
    { username: 'sales.admin' },
    { $set: { username: 'sales.admin', email: 'admin@salesoutreach.ai', password: hAdmin, role: 'ADMIN', updatedAt: new Date() } },
    { upsert: true }
  );
  await usersColl.updateOne(
    { username: 'intern.sales' },
    { $set: { username: 'intern.sales', email: 'intern.sales@salesoutreach.ai', password: hIntern, role: 'VIEWER', updatedAt: new Date() } },
    { upsert: true }
  );
  console.log('Users seeded with secure bcrypt hashes.');
  
  // 2. Client Leads
  const leadsColl = db.collection('clientleads');
  const leads = [
    {
      companyName: 'Nexus Retail Logistics',
      domain: 'nexuslogistics.pk',
      industry: 'Supply Chain',
      companySize: '150-300',
      location: 'Karachi, Pakistan',
      contactName: 'Tariq Mehmood',
      contactTitle: 'Supply Chain & Logistics Director',
      contactEmail: 'tariq.mehmood@nexuslogistics.pk',
      status: 'RESEARCHED',
      assignedIntern: 'intern.sales',
      aiSummary: 'Expanding logistics operator with multi-depot stock visibility and high manual RFQ turnaround time.',
      painPoints: [
        'Expanding warehouse network across multiple regions with decentralized stock',
        'Manual RFQ and vendor comparison cycles consuming 3-4 days per procurement cycle',
        'Recurring stock-outs reported on fast-moving high-margin retail SKUs'
      ],
      recommendedAngle: 'Procurement Agent automated RFQ generation and real-time multi-site stock cover forecasting.',
      updatedAt: new Date()
    },
    {
      companyName: 'Apex Cloud Innovations',
      domain: 'apexcloud.io',
      industry: 'B2B SaaS / Cloud',
      companySize: '50-120',
      location: 'Dubai & Islamabad',
      contactName: 'Sara Mansoor',
      contactTitle: 'VP BD (GCC Outbound)',
      contactEmail: 'sara@apexcloud.io',
      status: 'OUTREACH_SENT',
      assignedIntern: 'intern.sales',
      aiSummary: 'SaaS firm expanding into GCC; talent recruitment pipeline is bottlenecked with unprocessed resumes.',
      painPoints: [
        'Hiring aggressively across engineering and enterprise sales in UAE & Saudi',
        'Recruiters overwhelmed with manual resume parsing and candidate scheduling',
        'Outbound SDR team needs automated multichannel prospect sequencing'
      ],
      recommendedAngle: 'HR Agent autonomous resume screening, candidate WhatsApp pre-qualification.',
      updatedAt: new Date()
    },
    {
      companyName: 'Zenith Pharma Laboratories',
      domain: 'zenithpharma.com.pk',
      industry: 'Pharmaceutical',
      companySize: '500-1000',
      location: 'Lahore, Pakistan',
      contactName: 'Dr. Bilal Aslam',
      contactTitle: 'Director Global Sourcing & API Procurement',
      contactEmail: 'bilal.aslam@zenithpharma.com.pk',
      status: 'MEETING_BOOKED',
      assignedIntern: 'intern.sales',
      aiSummary: 'Pharma manufacturer operating under compliance, facing high raw material expiry costs.',
      painPoints: [
        'Strict stock-cover and raw material expiry planning requirements across 3 plants',
        'Multi-supplier raw material sourcing with unpredictable lead-time volatility',
        'Compliance-heavy approval workflows managed on scattered manual spreadsheets'
      ],
      recommendedAngle: 'Procurement Agent compliance-driven ERP sync and automated PO approvals.',
      updatedAt: new Date()
    },
    {
      companyName: 'CareTech Innovations',
      domain: 'caretech-health.com',
      industry: 'Healthcare',
      companySize: '200-400',
      location: 'Islamabad, Pakistan',
      contactName: 'Dr. Farhan Ali',
      contactTitle: 'Chief Operating Officer',
      contactEmail: 'farhan.ali@caretech-health.com',
      status: 'DEMO_HELD',
      assignedIntern: 'intern.sales',
      aiSummary: 'Digital healthcare provider expanding telemedicine network; clinic staff scheduling bottlenecks.',
      painPoints: [
        'High volume clinical and administrative hiring across multiple hospital clinics',
        'Shift scheduling and onboarding bottlenecks slowing down clinic launches',
        'Routine policy and benefits inquiries clogging central HR inboxes'
      ],
      recommendedAngle: 'HR Agent 24/7 candidate intake and credential verification rubrics.',
      updatedAt: new Date()
    },
    {
      companyName: 'Atlas Textile Mills',
      domain: 'atlastextiles.com.pk',
      industry: 'Manufacturing',
      companySize: '1000+',
      location: 'Faisalabad, Pakistan',
      contactName: 'Kamran Siddiqui',
      contactTitle: 'Head of Procurement & Materials',
      contactEmail: 'kamran.siddiqui@atlastextiles.com.pk',
      status: 'QUALIFIED',
      assignedIntern: 'intern.sales',
      aiSummary: 'Major textile export powerhouse evaluating enterprise AI solutions to unify procurement across 5 mills.',
      painPoints: [
        'Multi-site inventory with uneven stock cover and high inter-mill logistics costs',
        'Long overseas supplier lead times with currency fluctuation risks',
        'Procurement tracked across disparate legacy ERP and offline spreadsheets'
      ],
      recommendedAngle: 'Enterprise Procurement Agent multi-site consolidation and ERP sync.',
      updatedAt: new Date()
    },
    {
      companyName: 'Falcon Logistics MENA',
      domain: 'falconlogistics.ae',
      industry: 'Supply Chain',
      companySize: '800-1500',
      location: 'Dubai & Riyadh',
      contactName: 'Rashid Al-Maktoum',
      contactTitle: 'Managing Director - MENA Operations',
      contactEmail: 'rashid@falconlogistics.ae',
      status: 'CLOSED_WON',
      assignedIntern: 'intern.sales',
      aiSummary: 'High-volume GCC freight and fulfillment operator; signed pilot contract.',
      painPoints: [
        'Cross-border multi-currency customs and freight quotation latency',
        'Manual vendor rate card audits resulting in 4-6% invoicing leakage'
      ],
      recommendedAngle: 'Enterprise Procurement Copilot with live rate-card benchmarking.',
      updatedAt: new Date()
    }
  ];
  for (const l of leads) {
    await leadsColl.updateOne({ companyName: l.companyName }, { $set: l }, { upsert: true });
  }
  console.log('Leads seeded.');

  // 3. Meetings
  const meetsColl = db.collection('meetings');
  const meets = [
    {
      companyName: 'Zenith Pharma Laboratories',
      contactName: 'Dr. Bilal Aslam',
      contactEmail: 'bilal.aslam@zenithpharma.com.pk',
      title: 'Initial Product Demo: AI Procurement & Stock Cover Copilot',
      meetingType: 'PRODUCT_DEMO',
      date: '2026-11-12',
      startTime: '14:30',
      durationMinutes: 30,
      hostName: 'Senior Account Executive',
      hostRole: 'Enterprise Solutions Lead',
      meetingLink: 'https://meet.google.com/zenith-demo',
      status: 'SCHEDULED',
      updatedAt: new Date()
    },
    {
      companyName: 'Apex Cloud Innovations',
      contactName: 'Sara Mansoor',
      contactEmail: 'sara@apexcloud.io',
      title: 'Discovery Call: Scaling GCC Outbound with AI Sales Portal',
      meetingType: 'DISCOVERY_CALL',
      date: '2026-11-11',
      startTime: '16:00',
      durationMinutes: 20,
      hostName: 'Sales Director',
      hostRole: 'Growth Lead',
      meetingLink: 'https://meet.google.com/apex-demo',
      status: 'SCHEDULED',
      updatedAt: new Date()
    }
  ];
  for (const m of meets) {
    await meetsColl.updateOne({ companyName: m.companyName, date: m.date }, { $set: m }, { upsert: true });
  }
  console.log('Meetings seeded.');

  // 4. Products
  const prodsColl = db.collection('products');
  const prods = [
    {
      name: 'HR Agent',
      tagline: 'Autonomous recruitment, resume screening, candidate scheduling & employee onboarding',
      category: 'Human Resources & Talent Intelligence',
      description: 'An autonomous AI HR agent that screens hundreds of candidate resumes against role rubrics in seconds, conducts conversational pre-screening on WhatsApp & Web, automates interview scheduling, and answers employee policy queries 24/7.',
      keyFeatures: [
        'Automated Resume Parsing & Rubric Scorecard Matching',
        '24/7 WhatsApp & Web Candidate Pre-Screening Dialogue',
        '1-Click Automated Interview Scheduling with Calendar Sync',
        'Internal HR Policy & Employee Benefits Copilot',
        'Applicant Tracking System (ATS) Two-Way Integration'
      ],
      valuePropositions: [
        'Cuts time-to-hire from 28 days down to 6 days',
        'Saves 75% of recruiter time spent screening unqualified CVs',
        'Zero ghosting: every candidate receives instant responses and status updates'
      ],
      targetIcp: [
        'High-growth tech startups and agencies hiring aggressively',
        'BPO and Call Center operations with high talent turnover',
        'Corporate enterprises managing multi-department recruitment'
      ],
      pricingTiers: { starter: '$499 / mo', growth: '$1,299 / mo', enterprise: 'Custom Quote' },
      active: true,
      updatedAt: new Date()
    },
    {
      name: 'Procurement Agent',
      tagline: 'AI procurement & stock cover copilot for multi-vendor sourcing',
      category: 'Supply Chain & Enterprise Procurement',
      description: 'An AI procurement copilot that generates RFQs, compares vendor quotes, forecasts stock cover and reorder points, and routes purchase approvals, so buyers spend time negotiating instead of chasing spreadsheets.',
      keyFeatures: [
        'Automated RFQ Generation & Vendor Quote Comparison',
        'Stock Cover & Reorder-Point Forecasting',
        'Purchase Order Approvals with ERP Sync',
        'Supplier Risk & Lead-Time Alerts',
        'Spend Analytics & Savings Tracking'
      ],
      valuePropositions: [
        'Cuts RFQ turnaround from days down to hours',
        'Reduces stock-outs on fast-moving SKUs',
        'Surfaces savings through live vendor benchmarking'
      ],
      targetIcp: [
        'Pharma and healthcare distributors with strict stock cover',
        'Manufacturers running multi-site inventory',
        'Logistics and retail chains managing large SKU ranges'
      ],
      pricingTiers: { starter: '$699 / mo', growth: '$1,799 / mo', enterprise: 'Custom Quote' },
      active: true,
      updatedAt: new Date()
    }
  ];
  for (const p of prods) {
    await prodsColl.updateOne({ name: p.name }, { $set: p }, { upsert: true });
  }
  console.log('Products seeded.');

  // 5. Activities
  const actColl = db.collection('internactivities');
  const acts = [
    {
      internUsername: 'intern.sales',
      internName: 'Ayesha Khan',
      action: 'MEETING_BOOKED',
      companyName: 'Zenith Pharma Laboratories',
      details: 'Booked 30-min Product Demo for tomorrow 2:30 PM with Dr. Bilal Aslam (Zenith Pharma Laboratories)',
      createdAt: new Date(Date.now() - 3600000 * 2)
    },
    {
      internUsername: 'intern.sales',
      internName: 'Hamza Tariq',
      action: 'OUTREACH_SENT',
      companyName: 'Apex Cloud Innovations',
      details: 'Sent customized LinkedIn InMail & Connection note to VP of BD Sara Mansoor (Apex Cloud Innovations)',
      createdAt: new Date(Date.now() - 3600000 * 5)
    },
    {
      internUsername: 'intern.sales',
      internName: 'Ayesha Khan',
      action: 'AI_ENRICHED',
      companyName: 'Nexus Retail Logistics',
      details: 'AI synthesized company domain and generated cold email sequence for Head of Ops (Nexus Retail Logistics)',
      createdAt: new Date(Date.now() - 3600000 * 8)
    },
    {
      internUsername: 'intern.sales',
      internName: 'Hamza Tariq',
      action: 'LEAD_CREATED',
      companyName: 'Nexus Retail Logistics',
      details: 'Added new prospect researched from LinkedIn search in Karachi (Nexus Retail Logistics)',
      createdAt: new Date(Date.now() - 3600000 * 12)
    }
  ];
  for (const a of acts) {
    await actColl.updateOne({ companyName: a.companyName, action: a.action }, { $set: a }, { upsert: true });
  }
  console.log('Activities seeded.');

  console.log('ALL COLLECTIONS SEEDED IN MONGODB ATLAS SUCCESSFULLY!');
  process.exit(0);
}

seed().catch(e => { console.error('SEEDING_ERROR:', e); process.exit(1); });

