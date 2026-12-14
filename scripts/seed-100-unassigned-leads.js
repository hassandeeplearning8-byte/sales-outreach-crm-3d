const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('Set MONGODB_URI in your environment before running this script.');

const industries = [
  "Supply Chain",
  "B2B SaaS / Cloud",
  "Pharmaceutical",
  "Healthcare",
  "Manufacturing",
  "Technology & Services"
];

const companyPrefixes = [
  "Apex", "Nexus", "Zenith", "Vanguard", "Horizon", "Crest", "Pinnacle", "Stratum", "Hyperion", "Synapse",
  "Vector", "Quantum", "Pulse", "Ascent", "Omni", "Beacon", "Solstice", "Veritas", "Optima", "Fortis",
  "Kestrel", "Meridian", "Novus", "Terra", "Aura", "Catalyst", "Integra", "Aegis", "Prism", "Sovereign"
];

const companySuffixes = [
  "Logistics", "Cloud Systems", "BioSciences", "HealthTech", "Industrial", "Solutions", "Dynamics",
  "Analytics", "Technologies", "Global Labs", "Supply Network", "Software Group", "Robotics", "Consulting",
  "Engineering", "Digital", "Automation", "Ventures", "Enterprises", "Operations"
];

const firstNames = [
  "Alexander", "Sophia", "Zubair", "Fatima", "Marcus", "Elena", "Tariq", "Chloe", "David", "Amara",
  "Bilal", "Amina", "Vikram", "Hannah", "Farhan", "Layla", "Daniel", "Sarah", "Rehan", "Maya",
  "Kareem", "Jessica", "Hamza", "Zoya", "Christopher", "Nadia", "Usman", "Rachel", "Saad", "Maria"
];

const lastNames = [
  "Chen", "Al-Mansoor", "Siddiqui", "Kowalski", "Sterling", "Khan", "Patel", "Vogel", "Hashmi", "Novak",
  "Tariq", "Dubois", "Qureshi", "Lindqvist", "Rahman", "Sinclair", "Mirza", "Zhao", "Farooq", "Brennan",
  "Akhtar", "Santos", "Abbasi", "Mercer", "Malik", "Gomez", "Raza", "O'Connor", "Jamil", "Dupont"
];

const titles = [
  "VP of Business Development",
  "Chief Revenue Officer",
  "Head of Supply Chain",
  "Director of Sales & Partnerships",
  "VP of Global Procurement",
  "Head of Growth & Operations",
  "Director of Enterprise Sales",
  "Chief Technology Officer",
  "VP of Commercial Strategy",
  "Head of Inbound & Outbound Demand"
];

const locations = [
  "Dubai, UAE",
  "Riyadh, Saudi Arabia",
  "Singapore",
  "London, UK",
  "Karachi, Pakistan",
  "Berlin, Germany",
  "New York, USA",
  "Toronto, Canada",
  "Amsterdam, Netherlands",
  "Doha, Qatar"
];

const companySizes = ["50-200", "200-500", "500-1000", "1000-5000"];

async function seed100Leads() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(uri);
  console.log("Connected successfully!");

  const leads = [];
  const usedCompanies = new Set();

  for (let i = 1; i <= 100; i++) {
    let companyName = "";
    do {
      const p = companyPrefixes[Math.floor(Math.random() * companyPrefixes.length)];
      const s = companySuffixes[Math.floor(Math.random() * companySuffixes.length)];
      companyName = `${p} ${s} ${i > 50 ? "Group" : "International"}`;
    } while (usedCompanies.has(companyName));
    usedCompanies.add(companyName);

    const ind = industries[i % industries.length];
    const cleanComp = companyName.toLowerCase().replace(/[^a-z0-9]/g, "");
    const domain = `${cleanComp.slice(0, 15)}.com`;

    const fn = firstNames[Math.floor(Math.random() * firstNames.length)];
    const ln = lastNames[Math.floor(Math.random() * lastNames.length)];
    const contactName = `${fn} ${ln}`;
    const contactTitle = titles[i % titles.length];
    const contactEmail = `${fn.toLowerCase()}.${ln.toLowerCase()}@${domain}`;

    const size = companySizes[i % companySizes.length];
    const loc = locations[i % locations.length];

    // Deal value between $3,500 and $28,000 (increments of $500)
    const dealValue = (Math.floor(Math.random() * 50) + 7) * 500;

    leads.push({
      companyName,
      domain,
      linkedinCompanyUrl: `https://linkedin.com/company/${cleanComp.slice(0, 15)}`,
      industry: ind,
      companySize: size,
      location: loc,
      contactName,
      contactTitle,
      contactLinkedin: `https://linkedin.com/in/${fn.toLowerCase()}-${ln.toLowerCase()}`,
      contactEmail,
      contactPhone: `+1 (${Math.floor(Math.random() * 800) + 200}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
      rawLinkedinNotes: `Researched decision maker active in ${ind} sector in ${loc}. Looking to scale sales outbound.`,
      aiSummary: `${companyName} is an expanding ${size} employee enterprise in ${ind}. Current priority is outbound lead generation and enterprise sales efficiency.`,
      painPoints: [
        `Manual SDR research and domain scraping consuming 15+ hours weekly`,
        `Low reply rates on generic cold InMails to C-level prospects`,
        `Need automated discovery call scheduling with qualified ICP targets`
      ],
      recommendedAngle: `Agentic AI Outreach Suite: automated LinkedIn domain synthesis and personalized multi-touch sequences.`,
      suggestedConnectionNote: `Hi ${fn}, noticed your team at ${companyName} is scaling enterprise partnerships. Built an agent that automated 5x outbound meetings for ${ind} teams. Would love to share insights!`,
      suggestedInMail: `Subject: Accelerating ${companyName}'s sales pipeline with AI agents\n\nHi ${fn},\n\nManaging enterprise prospecting manually often limits SDR meeting booking rates. Our autonomous sales agents scan prospect tech-stacks and generate hyper-personalized icebreakers that triple response rates.\n\nOpen to a brief 15-minute preview this week?\n\nBest regards,\nSales Outreach Team`,
      suggestedEmail: `Hi ${fn},\n\nHope this finds you well. Reaching out because ${companyName} matches the profile of high-growth ${ind} firms using our agentic research suite to book 40+ qualified demos monthly.\n\nLet me know if Tuesday works for a quick walkthrough.\n\nBest,`,
      status: "RESEARCHED",
      assignedIntern: "Unassigned",
      dealValue: dealValue,
      notes: "Account imported into unassigned pool. Ready for admin lead distribution.",
      createdAt: new Date(Date.now() - Math.floor(Math.random() * 86400000 * 7)),
      updatedAt: new Date()
    });
  }

  console.log(`Generated ${leads.length} unassigned leads. Inserting into MongoDB Atlas...`);
  const res = await mongoose.connection.db.collection('clientleads').insertMany(leads);
  console.log(`SUCCESS! Inserted ${res.insertedCount} leads into MongoDB Atlas clientleads collection.`);

  const total = await mongoose.connection.db.collection('clientleads').countDocuments();
  const unassigned = await mongoose.connection.db.collection('clientleads').countDocuments({ assignedIntern: "Unassigned" });
  console.log(`Total leads in DB: ${total} | Unassigned leads pool: ${unassigned}`);

  await mongoose.disconnect();
  console.log("Disconnected and complete.");
  process.exit(0);
}

seed100Leads().catch(err => {
  console.error("Fatal seed error:", err);
  process.exit(1);
});
