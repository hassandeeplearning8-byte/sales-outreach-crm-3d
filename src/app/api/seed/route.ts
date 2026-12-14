import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { ClientLead } from "@/models/ClientLead";
import { Meeting } from "@/models/Meeting";
import { Product } from "@/models/Product";
import { InternActivity } from "@/models/InternActivity";

const SEED_USERS = [
  {
    username: "sales.admin",
    email: "admin@salesoutreach.ai",
    passwordRaw: "sales123",
    role: "ADMIN" as const,
  },
  {
    username: "intern.sales",
    email: "intern.sales@salesoutreach.ai",
    passwordRaw: "sales123",
    role: "VIEWER" as const,
  },
];

const SEED_LEADS = [
  {
    companyName: "Nexus Retail Logistics",
    domain: "nexuslogistics.pk",
    linkedinCompanyUrl: "https://linkedin.com/company/nexus-retail-logistics",
    industry: "Supply Chain",
    companySize: "150-300",
    location: "Karachi, Pakistan",
    contactName: "Tariq Mehmood",
    contactTitle: "Supply Chain & Logistics Director",
    contactEmail: "tariq.mehmood@nexuslogistics.pk",
    status: "RESEARCHED" as const,
    assignedIntern: "intern.sales",
    aiSummary: "Rapidly expanding logistics operator struggling with multi-depot stock visibility and high manual RFQ turnaround time across 4 regional fulfillment centers.",
    painPoints: [
      "Expanding warehouse network across multiple regions with decentralized stock",
      "Manual RFQ and vendor comparison cycles consuming 3-4 days per procurement cycle",
      "Recurring stock-outs reported on fast-moving high-margin retail SKUs",
    ],
    recommendedAngle: "Procurement Agent automated RFQ generation and real-time multi-site stock cover forecasting.",
    suggestedConnectionNote: "Hi Tariq, noticed Nexus Retail is expanding warehouse operations across the region. We help retail logistics teams automate supplier RFQs and prevent fast-moving SKU stockouts. Would love to share a quick 2-minute idea.",
    suggestedInMail: "Subject: Streamlining supplier RFQs & stock cover for Nexus Retail Logistics\n\nHi Tariq,\n\nRapid depot expansion usually creates procurement bottlenecks and stockout risks. Our Procurement Agent automates vendor RFQ comparisons and predicts reorder points across multiple sites.\n\nOpen to a 15-minute discovery call this Thursday at 2 PM?",
    suggestedEmail: "Subject: Nexus Retail Logistics - Automated vendor quotation & stock forecasting\n\nHi Tariq,\n\nI researched Nexus Retail's recent supply chain milestones. We assist regional logistics leaders in cutting vendor quote turnaround from 4 days to 45 minutes.\n\nWould it make sense to connect for a quick 15-minute briefing?\n\nBest regards,\nSales Outreach Team",
  },
  {
    companyName: "Apex Cloud Innovations",
    domain: "apexcloud.io",
    linkedinCompanyUrl: "https://linkedin.com/company/apex-cloud-innovations",
    industry: "B2B SaaS / Cloud",
    companySize: "50-120",
    location: "Dubai, UAE & Islamabad",
    contactName: "Sara Mansoor",
    contactTitle: "VP Business Development (GCC Outbound)",
    contactEmail: "sara@apexcloud.io",
    status: "OUTREACH_SENT" as const,
    assignedIntern: "intern.sales",
    aiSummary: "Scaling regional SaaS firm opening GCC operations; talent recruitment pipeline is bottlenecked with hundreds of unprocessed inbound engineering and SDR resumes.",
    painPoints: [
      "Hiring aggressively across engineering and enterprise sales in UAE & Saudi",
      "Recruiters overwhelmed with manual resume parsing and candidate scheduling",
      "Outbound SDR team needs automated multichannel prospect sequencing",
    ],
    recommendedAngle: "HR Agent autonomous resume screening, candidate WhatsApp pre-qualification and 1-click calendar booking.",
    suggestedConnectionNote: "Hi Sara, saw Apex Cloud is scaling outbound into the GCC. We assist high-growth SaaS teams in automating technical resume screening and candidate qualification. Love to connect!",
    suggestedInMail: "Subject: Scaling candidate screening for Apex Cloud GCC expansion\n\nHi Sara,\n\nScaling outbound teams usually leaves HR overloaded with screening unqualified CVs. Our HR Agent parses resumes against rubrics in seconds and runs 24/7 WhatsApp pre-screening.\n\nCould we grab 15 minutes this week to show you how it works?",
    suggestedEmail: "Subject: Apex Cloud - Automated hiring & SDR ramp-up\n\nHi Sara,\n\nHope your week is off to a great start. I noticed your team is hiring aggressively across the GCC. We help B2B SaaS companies slash time-to-hire from 28 to 6 days.\n\nWould you be open to a 15-minute conversation?\n\nBest,\nSales Outreach Team",
  },
  {
    companyName: "Zenith Pharma Laboratories",
    domain: "zenithpharma.com.pk",
    linkedinCompanyUrl: "https://linkedin.com/company/zenith-pharma-labs",
    industry: "Pharmaceutical",
    companySize: "500-1000",
    location: "Lahore, Pakistan",
    contactName: "Dr. Bilal Aslam",
    contactTitle: "Director Global Sourcing & API Procurement",
    contactEmail: "bilal.aslam@zenithpharma.com.pk",
    status: "MEETING_BOOKED" as const,
    assignedIntern: "intern.sales",
    aiSummary: "Large pharmaceutical manufacturer operating under strict compliance regulations, facing high raw material expiry costs and supplier lead-time variance.",
    painPoints: [
      "Strict stock-cover and raw material expiry planning requirements across 3 plants",
      "Multi-supplier raw material sourcing with unpredictable lead-time volatility",
      "Compliance-heavy approval workflows managed on scattered manual spreadsheets",
    ],
    recommendedAngle: "Procurement Agent compliance-driven ERP sync, automated PO approvals and audit-ready vendor benchmarking.",
    suggestedConnectionNote: "Dr. Bilal, respect your leadership in pharmaceutical sourcing at Zenith. We help regulated pharma manufacturers maintain zero-stockout compliance while optimizing API purchase prices. Looking forward to connecting.",
    suggestedInMail: "Subject: API raw material stock cover & supplier benchmarking for Zenith Pharma\n\nDear Dr. Bilal,\n\nManaging active ingredient reorder points while preventing batch expiry is a complex challenge. Our AI Procurement Agent helps pharma leaders automate purchase approvals and predict supplier risk in real time.\n\nWe have our Product Demo scheduled for tomorrow at 2:30 PM.",
    suggestedEmail: "Subject: Meeting Confirmation: Zenith Pharma Procurement Copilot Demo\n\nDear Dr. Bilal,\n\nConfirming our product walkthrough tomorrow at 2:30 PM PKT. We will demonstrate live how our Procurement Agent streamlines raw material stock cover and supplier price benchmarking.\n\nGoogle Meet Link: https://meet.google.com/zenith-demo\n\nWarm regards,\nSales Outreach Team",
  },
  {
    companyName: "CareTech Innovations",
    domain: "caretech-health.com",
    linkedinCompanyUrl: "https://linkedin.com/company/caretech-innovations",
    industry: "Healthcare",
    companySize: "200-400",
    location: "Islamabad, Pakistan",
    contactName: "Dr. Farhan Ali",
    contactTitle: "Chief Operating Officer",
    contactEmail: "farhan.ali@caretech-health.com",
    status: "DEMO_HELD" as const,
    assignedIntern: "intern.sales",
    aiSummary: "Digital healthcare provider expanding telemedicine and clinic network; clinic staff scheduling and high turnover creates ongoing operational friction.",
    painPoints: [
      "High volume clinical and administrative hiring across multiple hospital clinics",
      "Shift scheduling and onboarding bottlenecks slowing down clinic launches",
      "Routine policy and benefits inquiries clogging central HR inboxes",
    ],
    recommendedAngle: "HR Agent 24/7 candidate intake, credential verification rubrics and automated shift onboarding.",
    suggestedConnectionNote: "Dr. Farhan, congratulations on CareTech's network expansion. We help healthcare organizations automate clinical staff pre-screening and onboarding. Delighted to connect.",
    suggestedInMail: "Subject: Reducing healthcare staff onboarding time for CareTech\n\nDear Dr. Farhan,\n\nFollowing our demo walkthrough, I have shared the recorded deck highlighting how CareTech can automate clinical candidate pre-screening and save 75% of recruiter time.\n\nLook forward to your review of the pilot proposal.",
    suggestedEmail: "Subject: CareTech - HR Agent Pilot Brief & Follow-up\n\nDear Dr. Farhan,\n\nThank you for your time during our demonstration call. Attached is the customized pilot roadmap designed to automate clinical candidate screening across your 4 clinic clusters.\n\nBest regards,\nSales Outreach Team",
  },
  {
    companyName: "Atlas Textile Mills",
    domain: "atlastextiles.com.pk",
    linkedinCompanyUrl: "https://linkedin.com/company/atlas-textile-mills",
    industry: "Manufacturing",
    companySize: "1000+",
    location: "Faisalabad, Pakistan",
    contactName: "Kamran Siddiqui",
    contactTitle: "Head of Procurement & Materials",
    contactEmail: "kamran.siddiqui@atlastextiles.com.pk",
    status: "QUALIFIED" as const,
    assignedIntern: "intern.sales",
    aiSummary: "Major textile export powerhouse evaluating enterprise AI solutions to unify raw yarn, dyes, and machinery parts procurement across 5 mill units.",
    painPoints: [
      "Multi-site inventory with uneven stock cover and high inter-mill logistics costs",
      "Long overseas supplier lead times with currency fluctuation risks",
      "Procurement tracked across disparate legacy ERP and offline spreadsheets",
    ],
    recommendedAngle: "Enterprise Procurement Agent multi-site consolidation, currency-adjusted vendor quote ranking, and ERP synchronization.",
    suggestedConnectionNote: "Kamran sahib, admiring Atlas Textile's export growth. We help industrial manufacturers eliminate duplicate purchases and optimize supplier lead-times with an AI procurement copilot. Connecting here.",
    suggestedInMail: "Subject: Proposal review: Multi-mill procurement automation for Atlas Textiles\n\nDear Kamran,\n\nOur solutions architecture team has finalized the custom Atlas Textile integration architecture for your 5 mill sites. The pilot proposal is ready for your executive review.\n\nLet's schedule a 20-minute proposal walkthrough.",
    suggestedEmail: "Subject: Atlas Textile Mills - Custom Procurement Copilot Proposal\n\nDear Kamran,\n\nPlease find attached our formal commercial proposal and technical integration scope for the Atlas Textile procurement pilot.\n\nWarm regards,\nSales Outreach Team",
  },
  {
    companyName: "Falcon Logistics MENA",
    domain: "falconlogistics.ae",
    linkedinCompanyUrl: "https://linkedin.com/company/falcon-logistics-mena",
    industry: "Supply Chain",
    companySize: "800-1500",
    location: "Dubai & Riyadh",
    contactName: "Rashid Al-Maktoum",
    contactTitle: "Managing Director - MENA Operations",
    contactEmail: "rashid@falconlogistics.ae",
    status: "CLOSED_WON" as const,
    assignedIntern: "intern.sales",
    aiSummary: "High-volume GCC freight and fulfillment operator; signed enterprise pilot contract for automated cross-border vendor quote comparison and stock cover alerts.",
    painPoints: [
      "Cross-border multi-currency customs and freight quotation latency",
      "Manual vendor rate card audits resulting in 4-6% invoicing leakage",
    ],
    recommendedAngle: "Enterprise Procurement Copilot with live rate-card benchmarking and ERP webhook automations.",
    suggestedConnectionNote: "Rashid, excited to partner with Falcon Logistics across the GCC region. Thank you for your trust in our Enterprise Procurement Copilot.",
    suggestedInMail: "Subject: Welcome to the AI Sales & Procurement Portal, Falcon Logistics team!\n\nDear Rashid,\n\nOnboarding is officially underway. Our implementation engineering team has provisioned your dedicated tenant and will conduct the kick-off call this Monday.",
    suggestedEmail: "Subject: Falcon Logistics MENA - Onboarding & Implementation Kick-off\n\nDear Rashid,\n\nWe are thrilled to officially welcome Falcon Logistics MENA to our enterprise platform. Contract execution is complete and your dedicated Slack channel is live.\n\nBest regards,\nExecutive Solutions Team",
  },
];

const SEED_MEETINGS = [
  {
    companyName: "Zenith Pharma Laboratories",
    contactName: "Dr. Bilal Aslam",
    contactEmail: "bilal.aslam@zenithpharma.com.pk",
    contactTitle: "Director Global Sourcing & API Procurement",
    title: "Initial Product Demo: AI Procurement & Stock Cover Copilot",
    meetingType: "PRODUCT_DEMO" as const,
    date: "2026-11-12",
    startTime: "14:30",
    durationMinutes: 30,
    hostName: "Senior Account Executive",
    hostRole: "Enterprise Solutions Lead",
    meetingLink: "https://meet.google.com/zenith-demo",
    agenda: "1. Confirm active ingredient sourcing bottlenecks\n2. Live demonstration of AI Procurement Agent\n3. Review Starter vs Growth pilot scope",
    prepBrief: {
      painPoints: [
        "Strict stock-cover and raw material expiry planning bottlenecks across 3 plants",
        "Multi-supplier price variance goes untracked across manufacturing sites",
        "Needs live SAP benchmark audit within 14 days",
      ],
      pitchAngle: "Focus on automated purchase order approval gates and ERP two-way sync.",
      recommendedProduct: "Procurement Agent",
      talkingPoints: [
        "Highlight 75% faster vendor quote turnaround",
        "Emphasize zero-error expiry prediction",
        "Present the 14-day risk-free pilot structure",
      ],
    },
    status: "SCHEDULED" as const,
  },
  {
    companyName: "Apex Cloud Innovations",
    contactName: "Sara Mansoor",
    contactEmail: "sara@apexcloud.io",
    contactTitle: "VP Business Development (GCC Outbound)",
    title: "Discovery Call: Scaling GCC Outbound with AI Sales Portal",
    meetingType: "DISCOVERY_CALL" as const,
    date: "2026-11-11",
    startTime: "16:00",
    durationMinutes: 20,
    hostName: "Sales Director",
    hostRole: "Growth Lead",
    meetingLink: "https://meet.google.com/apex-demo",
    agenda: "1. Overview of GCC outbound sales goals\n2. Recruiting bottlenecks and candidate screening\n3. Walkthrough of HR Agent candidate pre-qualification",
    prepBrief: {
      painPoints: [
        "Expanding sales development team for GCC enterprise outbound",
        "Recruiters overloaded with manual resume qualification and candidate scheduling",
        "Looking for automated 3-touch LinkedIn & InMail sequences",
      ],
      pitchAngle: "Position HR Agent as a 24/7 autonomous recruiter that cuts time-to-hire by 75%.",
      recommendedProduct: "HR Agent",
      talkingPoints: [
        "Show WhatsApp candidate dialog screen",
        "Demonstrate rubric scorecard matching against job description",
        "Confirm 15-minute pilot onboarding timeline",
      ],
    },
    status: "SCHEDULED" as const,
  },
];

const SEED_PRODUCTS = [
  {
    name: "HR Agent",
    tagline: "Autonomous recruitment, resume screening, candidate scheduling & employee onboarding",
    category: "Human Resources & Talent Intelligence",
    description: "An autonomous AI HR agent that screens hundreds of candidate resumes against role rubrics in seconds, conducts conversational pre-screening on WhatsApp & Web, automates interview scheduling, and answers employee policy queries 24/7.",
    keyFeatures: [
      "Automated Resume Parsing & Rubric Scorecard Matching",
      "24/7 WhatsApp & Web Candidate Pre-Screening Dialogue",
      "1-Click Automated Interview Scheduling with Calendar Sync",
      "Internal HR Policy & Employee Benefits Copilot",
      "Applicant Tracking System (ATS) Two-Way Integration",
    ],
    valuePropositions: [
      "Cuts time-to-hire from 28 days down to 6 days",
      "Saves 75% of recruiter time spent screening unqualified CVs",
      "Zero ghosting: every candidate receives instant responses and status updates",
    ],
    targetIcp: [
      "High-growth tech startups and agencies hiring aggressively",
      "BPO and Call Center operations with high talent turnover",
      "Corporate enterprises managing multi-department recruitment",
    ],
    pricingTiers: {
      starter: "$499 / mo",
      growth: "$1,299 / mo",
      enterprise: "Custom Quote",
    },
    pitchDeckSlides: [
      {
        title: "Why Teams Switch",
        subtitle: "1 / 3 • THE PROBLEM",
        bullets: [
          "Recruiters lose hours screening resumes that go nowhere",
          "Candidates are ghosted for weeks and top talent walks away",
          "Scheduling and repetitive policy questions clog HR inboxes",
        ],
        statHighlight: "28 Days",
        badge: "Industry Average",
      },
      {
        title: "Meet HR Agent",
        subtitle: "2 / 3 • THE SOLUTION",
        bullets: [
          "Automated Resume Parsing & Rubric Scorecard Matching in seconds",
          "24/7 WhatsApp & Web Pre-Screening with conversational QA",
          "1-Click Calendar Scheduling with Google & Outlook sync",
        ],
        statHighlight: "6 Days",
        badge: "With HR Agent",
      },
      {
        title: "ROI & Investment",
        subtitle: "3 / 3 • PRICING & VALUE",
        bullets: [
          "Cuts time-to-hire from 28 days down to 6 days",
          "Saves 75% of internal recruiter time",
          "Plans: Starter $499/mo • Growth $1,299/mo • Enterprise Custom",
        ],
        statHighlight: "75%",
        badge: "Time Saved",
      },
    ],
    battlecards: [
      {
        objection: "We already have an ATS",
        rebuttal: "Great! We plug directly into Greenhouse, Lever, or Workday rather than replacing them. The agent sits on top and syncs two-way so your team keeps its existing source of truth.",
        keyAngle: "Typical integration takes days, not months.",
      },
      {
        objection: "Price / Budget",
        rebuttal: "Anchor on the cost of open positions: every unfilled engineer or SDR costs thousands in lost velocity. Most teams recover the monthly fee in saved recruiter hours within week two.",
        keyAngle: "Starter tier is less than half the cost of one agency placement.",
      },
      {
        objection: "Data Privacy & Security",
        rebuttal: "Candidate resumes are processed with bank-grade encryption, zero retention training, and role-based access control. Full audit logs are available on every screening decision.",
        keyAngle: "Offer security questionnaire and compliance docs up front.",
      },
    ],
    active: true,
  },
  {
    name: "Procurement Agent",
    tagline: "AI procurement & stock cover copilot for multi-vendor sourcing",
    category: "Supply Chain & Enterprise Procurement",
    description: "An AI procurement copilot that generates RFQs, compares vendor quotes, forecasts stock cover and reorder points, and routes purchase approvals, so buyers spend time negotiating instead of chasing spreadsheets.",
    keyFeatures: [
      "Automated RFQ Generation & Vendor Quote Comparison",
      "Stock Cover & Reorder-Point Forecasting",
      "Purchase Order Approvals with ERP Sync",
      "Supplier Risk & Lead-Time Alerts",
      "Spend Analytics & Savings Tracking",
    ],
    valuePropositions: [
      "Cuts RFQ turnaround from days down to hours",
      "Reduces stock-outs on fast-moving SKUs",
      "Surfaces savings through live vendor benchmarking",
    ],
    targetIcp: [
      "Pharma and healthcare distributors with strict stock cover",
      "Manufacturers running multi-site inventory",
      "Logistics and retail chains managing large SKU ranges",
    ],
    pricingTiers: {
      starter: "$699 / mo",
      growth: "$1,799 / mo",
      enterprise: "Custom Quote",
    },
    pitchDeckSlides: [
      {
        title: "Why Teams Switch",
        subtitle: "1 / 3 • THE PROBLEM",
        bullets: [
          "Manual RFQs and vendor comparison take days per order",
          "Reorder points are guesswork, causing stock-outs and overstock",
          "Approvals and supplier risk live in scattered spreadsheets",
        ],
        statHighlight: "4 Days",
        badge: "Typical RFQ Time",
      },
      {
        title: "Meet Procurement Agent",
        subtitle: "2 / 3 • THE SOLUTION",
        bullets: [
          "Automated RFQ dispatch and side-by-side quote comparison",
          "Predictive stock-cover modeling with automated lead-time buffers",
          "Enterprise ERP integration and multi-level approval workflows",
        ],
        statHighlight: "45 Min",
        badge: "With AI Copilot",
      },
      {
        title: "ROI & Investment",
        subtitle: "3 / 3 • PRICING & VALUE",
        bullets: [
          "Cuts RFQ turnaround from days down to 45 minutes",
          "Prevents costly stock-outs on high-margin fast-moving inventory",
          "Plans: Starter $699/mo • Growth $1,799/mo • Enterprise Custom",
        ],
        statHighlight: "12%",
        badge: "Direct Savings",
      },
    ],
    battlecards: [
      {
        objection: "We already use SAP / Oracle / ERP",
        rebuttal: "We don't replace your ERP; we become the intelligent frontline. Buyers interact with the agent via chat or web, and all approved POs sync automatically back into your ERP ledger.",
        keyAngle: "Eliminates manual ERP data re-entry.",
      },
      {
        objection: "What if AI orders the wrong quantity?",
        rebuttal: "Humans always stay in control. The agent suggests optimal reorder points and draft POs, but every purchase requires human approval through your standard sign-off matrix.",
        keyAngle: "Strict approval gates with zero unverified automated spending.",
      },
      {
        objection: "Timing / Not ready for AI",
        rebuttal: "Start with a single SKU category or single warehouse for a 14-day proof of concept. No complex ERP overhaul needed to see immediate supplier quote comparisons.",
        keyAngle: "Zero-risk pilot with measurable time savings.",
      },
    ],
    active: true,
  },
];

const SEED_ACTIVITIES = [
  {
    internUsername: "intern.sales",
    internName: "Ayesha Khan",
    action: "MEETING_BOOKED" as const,
    companyName: "Zenith Pharma Laboratories",
    details: "Booked 30-min Product Demo for tomorrow 2:30 PM with Dr. Bilal Aslam (Zenith Pharma Laboratories)",
  },
  {
    internUsername: "intern.sales",
    internName: "Hamza Tariq",
    action: "OUTREACH_SENT" as const,
    companyName: "Apex Cloud Innovations",
    details: "Sent customized LinkedIn InMail & Connection note to VP of BD Sara Mansoor (Apex Cloud Innovations)",
  },
  {
    internUsername: "intern.sales",
    internName: "Ayesha Khan",
    action: "AI_ENRICHED" as const,
    companyName: "Nexus Retail Logistics",
    details: "AI synthesized company domain and generated cold email sequence for Head of Ops (Nexus Retail Logistics)",
  },
  {
    internUsername: "intern.sales",
    internName: "Hamza Tariq",
    action: "LEAD_CREATED" as const,
    companyName: "Nexus Retail Logistics",
    details: "Added new prospect researched from LinkedIn search in Karachi (Nexus Retail Logistics)",
  },
];

export async function GET() {
  try {
    await connectDB();

    // 1. Seed or update Users with bcrypt hashed passwords
    const usersCreated: string[] = [];
    for (const u of SEED_USERS) {
      const existing = await User.findOne({ username: u.username });
      if (!existing) {
        const hashedPassword = await bcrypt.hash(u.passwordRaw, 12);
        await User.create({
          username: u.username,
          email: u.email,
          password: hashedPassword,
          role: u.role,
        });
        usersCreated.push(u.username);
      } else {
        // Ensure role and password are correct
        const hashedPassword = await bcrypt.hash(u.passwordRaw, 12);
        existing.password = hashedPassword;
        existing.role = u.role;
        existing.email = u.email;
        await existing.save();
        usersCreated.push(`${u.username} (updated)`);
      }
    }

    // 2. Seed Client Leads
    let leadsCount = 0;
    for (const lead of SEED_LEADS) {
      await ClientLead.findOneAndUpdate(
        { companyName: lead.companyName },
        { ...lead },
        { upsert: true, new: true }
      );
      leadsCount++;
    }

    // 3. Seed Meetings
    let meetingsCount = 0;
    for (const meet of SEED_MEETINGS) {
      await Meeting.findOneAndUpdate(
        { companyName: meet.companyName, date: meet.date },
        { ...meet },
        { upsert: true, new: true }
      );
      meetingsCount++;
    }

    // 4. Seed Products
    let productsCount = 0;
    for (const prod of SEED_PRODUCTS) {
      await Product.findOneAndUpdate(
        { name: prod.name },
        { ...prod },
        { upsert: true, new: true }
      );
      productsCount++;
    }

    // 5. Seed Activities
    let activitiesCount = 0;
    for (const act of SEED_ACTIVITIES) {
      const exists = await InternActivity.findOne({
        companyName: act.companyName,
        action: act.action,
        details: act.details,
      });
      if (!exists) {
        await InternActivity.create(act);
        activitiesCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: "Database seeded successfully with all B2B Sales Outreach data.",
      summary: {
        users: usersCreated,
        leads: leadsCount,
        meetings: meetingsCount,
        products: productsCount,
        newActivities: activitiesCount,
      },
    });
  } catch (error: any) {
    console.error("Seed error:", error);
    return NextResponse.json({ error: error.message || "Failed to seed database" }, { status: 500 });
  }
}
