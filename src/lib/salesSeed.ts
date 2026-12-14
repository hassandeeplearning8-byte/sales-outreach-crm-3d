import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { ClientLead } from "@/models/ClientLead";
import { Meeting } from "@/models/Meeting";
import { InternActivity } from "@/models/InternActivity";

export async function ensureSalesSeedData() {
  await connectDB();

  // 1. Seed Products if empty
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.create([
      {
        name: "Agentic AI Sales Outreach Suite",
        tagline: "Supercharge sales pipelines with 24/7 autonomous LinkedIn & Email research agents",
        category: "Sales Acceleration & Lead Intelligence",
        description: "An end-to-end intelligent agent system that scans company domains, maps decision-makers on LinkedIn, writes hyper-personalized icebreakers, and drives qualified discovery meetings into your calendar automatically.",
        keyFeatures: [
          "Automated LinkedIn Prospect & Decision-Maker Scraping",
          "Deep Domain & Tech-Stack Intelligence Synthesis",
          "Hyper-personalized InMail & Cold Email Generator",
          "Automated Multi-Touch Follow-up Sequence Engine",
          "1-Click Meeting Booking & Calendar Synchronization",
        ],
        valuePropositions: [
          "5x increase in qualified meeting booking rates",
          "Saves 15+ hours per week per sales intern/SDR",
          "Zero generic spam — every touchpoint is hyper-personalized to domain signals",
        ],
        targetIcp: [
          "B2B SaaS Companies ($1M - $50M ARR)",
          "IT Services & Software Consulting Agencies",
          "High-growth startups with small SDR/Sales teams",
          "B2B Manufacturing & Export Firms",
        ],
        pricingTiers: {
          starter: "$799 / mo (Up to 1,000 researched leads/mo)",
          growth: "$1,899 / mo (Up to 5,000 leads + AI Warm Email Infrastructure)",
          enterprise: "Custom (Dedicated SDR agents + Custom CRM integration)",
        },
        pitchDeckSlides: [
          {
            title: "The Problem: Cold Outreach is Broken",
            subtitle: "Sales teams spend 70% of their time researching LinkedIn and writing generic emails that get 1% response rates.",
            bullets: [
              "Interns burn out manually copy-pasting LinkedIn profiles",
              "Lack of deep domain research leads to generic, ignored pitches",
              "Slow response times lose interested prospects to competitors",
            ],
            statHighlight: "82% of B2B decision-makers ignore generic cold outreach",
            badge: "Industry Challenge",
          },
          {
            title: "Our Solution: Agentic Research & Outreach",
            subtitle: "AI agents research prospect domains, uncover actual business pain points, and draft personalized messages that book calls.",
            bullets: [
              "Instant domain crawler extracts value proposition and pain points in 5 seconds",
              "LinkedIn InMail & Connection Note generator under 300 characters",
              "Automated meeting booking with Google Meet & Zoom prep briefings",
            ],
            statHighlight: "340% Higher reply rate than traditional email blasts",
            badge: "Value Delivery",
          },
          {
            title: "Client Results & ROI",
            subtitle: "Measurable impact achieved within the first 30 days of deployment.",
            bullets: [
              "Client TechNova: 48 meetings booked in Month 1 with 2 SDRs",
              "Average cost per booked discovery call reduced from $240 to $38",
              "100% automated handoff from LinkedIn reply to Calendar invite",
            ],
            statHighlight: "4.8x Pipeline Velocity",
            badge: "Proven Track Record",
          },
        ],
        battlecards: [
          {
            objection: "We already have sales interns doing manual LinkedIn prospecting.",
            rebuttal: "Our platform doesn't replace your interns — it gives them superpowers. Instead of spending 20 minutes reading one LinkedIn profile, they paste the profile and get a customized pitch and connection note in 3 seconds, enabling 10x more high-quality outreach daily.",
            keyAngle: "Productivity multiplier for existing interns",
          },
          {
            objection: "We tried cold email tools like Apollo or Lemlist and they went to spam.",
            rebuttal: "Apollo and Lemlist send static blasts. Our suite performs deep domain synthesis first, tailoring every sentence to the company's real-time signals, keeping deliverability high and response rates above 18%.",
            keyAngle: "Hyper-personalization vs spam blasts",
          },
        ],
        active: true,
      },
      {
        name: "Enterprise AI Procurement & Supply Chain Copilot",
        tagline: "SAP ECC & ERP Intelligence that stops production outages and trims material costs",
        category: "Enterprise ERP & Operations",
        description: "A secure AI assistant integrating directly with SAP ECC (MARD, MARC, EKKO, EKPO) to monitor stock cover across manufacturing plants, detect purchase price variances, and alert buyers before stockouts stop assembly lines.",
        keyFeatures: [
          "Real-time SAP ECC Table Integration (Stock, POs, MRP)",
          "Low Stock Cover & Production Risk Early-Warning Engine",
          "Automated Purchase Price Variance (PPV) Benchmark Tracker",
          "Multilingual Assistant (Natural English + Roman Urdu)",
          "Human-in-the-Loop Approval for PO / RFQ dispatches",
        ],
        valuePropositions: [
          "Zero unannounced production stoppages due to raw material stockouts",
          "Average 3-7% procurement cost savings from benchmark price auditing",
          "Instant natural language querying across thousands of SAP line items",
        ],
        targetIcp: [
          "FMCG & Food Manufacturers (e.g. Shan, Unilever suppliers)",
          "Pharmaceutical & Chemical Producers",
          "Automotive & Industrial Manufacturing Plants",
        ],
        pricingTiers: {
          starter: "$2,500 / mo (Single plant deployment)",
          growth: "$5,500 / mo (Multi-plant + real-time SAP webhook alerts)",
          enterprise: "Custom (On-Prem / Private Cloud + Custom ERP connectors)",
        },
        pitchDeckSlides: [
          {
            title: "The Manufacturing Nightmare: Hidden Stockouts",
            subtitle: "A $20 packaging film shortage can halt a $500,000 biscuit or pharma production line.",
            bullets: [
              "ERP reports are buried in slow, complex transaction codes (MB52, ME2L)",
              "Planners only realize critical raw material is missing when machines stop",
              "Price drift across plants goes undetected for months",
            ],
            statHighlight: "$150,000 average cost per unplanned plant downtime incident",
            badge: "Critical Risk",
          },
          {
            title: "Natural Language ERP Querying",
            subtitle: "Store managers and buyers can ask 'Kitna stock bacha hai?' on WhatsApp or web.",
            bullets: [
              "Translates Roman Urdu & English into verified SAP table queries",
              "Calculates exact stock cover in days based on 30-day run-rates",
              "Automated alerts when stock drops below 10 days of production",
            ],
            statHighlight: "Instant answers in < 1.2s",
            badge: "Operational Simplicity",
          },
        ],
        battlecards: [
          {
            objection: "Our IT team is very strict about SAP data security.",
            rebuttal: "Our architecture is read-only for analytics with zero exposure of sensitive banking details (LFBK). We support on-prem proxy deployment so company data never leaves your enterprise boundary.",
            keyAngle: "Bank-grade enterprise security and read-only connectors",
          },
          {
            objection: "Our plant supervisors only speak Urdu, they won't use a tech tool.",
            rebuttal: "That is our strongest differentiator! Our assistant was built specifically for Pakistani plant teams, natively understanding Roman Urdu voice and text commands.",
            keyAngle: "Native Roman Urdu conversational capability",
          },
        ],
        active: true,
      },
      {
        name: "Omnichannel AI Customer Support & Voice Bot",
        tagline: "24/7 autonomous support across WhatsApp, Web, and Phone with CRM sync",
        category: "Customer Experience & Retention",
        description: "Deploy production-grade conversational AI agents that resolve customer inquiries, handle order tracking, process appointment bookings, and escalate complex issues with full chat history.",
        keyFeatures: [
          "Official WhatsApp Business Cloud API Integration",
          "Sub-second Voice & Text response in English & Roman Urdu",
          "Live CRM & Order Management sync (Shopify, WooCommerce, Custom API)",
          "Sentiment Analysis & Instant Human Handoff Routing",
        ],
        valuePropositions: [
          "Handles 85% of tier-1 customer inquiries without human staff",
          "Zero queue times, 24/7/365 availability",
          "Cuts customer support overhead by up to 60%",
        ],
        targetIcp: [
          "E-commerce & D2C Brands",
          "Healthcare Clinics & Diagnostic Centers",
          "Financial Services & Microfinance",
        ],
        pricingTiers: {
          starter: "$499 / mo (Up to 5,000 conversations)",
          growth: "$1,299 / mo (Up to 25,000 conversations + Voice AI)",
          enterprise: "Custom (Unlimited chats + Dedicated SLA)",
        },
        pitchDeckSlides: [
          {
            title: "Modern Customers Demand Instant Answers",
            subtitle: "Waiting 2 hours for a WhatsApp response causes 60% of buyers to abandon carts.",
            bullets: [
              "Support staff can't handle peak holiday or evening surges",
              "Repetitive questions ('Where is my order?') consume 75% of rep time",
              "Inconsistent answers lead to customer churn",
            ],
            statHighlight: "60% of buyers buy from whoever responds first",
            badge: "Customer Expectation",
          },
        ],
        battlecards: [
          {
            objection: "AI chatbots make stupid mistakes and frustrate customers.",
            rebuttal: "Traditional keyword bots did. Our LLM-powered agent is grounded in your company's live knowledge base with strict guardrails and seamless human takeover the moment frustration is detected.",
            keyAngle: "Grounded RAG architecture with human escalation",
          },
        ],
        active: true,
      },
    ]);
  }

  // 2. Seed Client Leads if empty
  const clientCount = await ClientLead.countDocuments();
  if (clientCount === 0) {
    const defaultProduct = await Product.findOne({ name: "Agentic AI Sales Outreach Suite" });
    const productId = defaultProduct ? (defaultProduct._id as unknown as string).toString() : "";

    await ClientLead.create([
      {
        companyName: "Nexus Retail Logistics",
        domain: "nexuslogistics.pk",
        linkedinCompanyUrl: "https://www.linkedin.com/company/nexus-retail-logistics",
        industry: "Supply Chain & Logistics",
        companySize: "200-500",
        location: "Karachi, Pakistan",
        contactName: "Tariq Mehmood",
        contactTitle: "Head of Digital Operations & Procurement",
        contactLinkedin: "https://www.linkedin.com/in/tariq-mehmood-logistics",
        contactEmail: "tariq.mehmood@nexuslogistics.pk",
        contactPhone: "+92 300 8291024",
        rawLinkedinNotes: "Leading 3PL operations across Sindh & Punjab. Recently posted on LinkedIn seeking AI solutions to optimize fleet dispatch and supplier invoice reconciliation. 15+ years in logistics.",
        aiSummary: "Fast-growing third-party logistics provider managing multi-city warehouse hubs. Currently seeking automation to reduce supplier discrepancies and manual coordination.",
        painPoints: [
          "Manual supplier invoice and PO reconciliation taking days",
          "Slow customer dispatch notifications causing high support tickets",
          "Lack of real-time visibility across Karachi and Lahore warehouses",
        ],
        recommendedProductId: productId,
        recommendedAngle: "Pitch our AI Workflow & ERP Copilot to automate invoice reconciliation and provide instant WhatsApp dispatch tracking.",
        suggestedConnectionNote: "Hi Tariq, loved your post on 3PL dispatch bottlenecks. We built an AI agent for logistics operators that cuts reconciliation time by 80%. Would love to connect!",
        suggestedInMail: "Hi Tariq, noticed Nexus is expanding warehousing across Punjab. Fast scaling often strains vendor invoice reconciliation. We recently helped a similar 3PL automate PO matching and supplier updates, saving 20 hours/week. Would you be open to a quick 15-min discovery call this Thursday at 3 PM?",
        suggestedEmail: "Subject: Quick question regarding Nexus Logistics' supplier automation\n\nHi Tariq,\n\nI saw your recent LinkedIn update regarding 3PL optimization in Karachi and Lahore. Scaling warehouse operations often creates major friction in manual invoice matching and vendor communications.\n\nOur AI Procurement & Operations Copilot integrates directly with your existing systems to reconcile orders automatically and provide instant WhatsApp dispatch updates.\n\nCould we jump on a brief 15-minute introductory call this week to see if this aligns with your Q4 goals?\n\nBest regards,\nSales Outreach Team",
        status: "RESEARCHED",
        assignedIntern: "Ayesha Khan (Intern)",
        notes: "Very active on LinkedIn. Best time to reach out is mornings around 10 AM.",
      },
      {
        companyName: "Apex Cloud Innovations",
        domain: "apexcloud.io",
        linkedinCompanyUrl: "https://www.linkedin.com/company/apex-cloud-innovations",
        industry: "B2B SaaS / Cloud Hosting",
        companySize: "50-100",
        location: "Lahore, Pakistan & UAE",
        contactName: "Sara Mansoor",
        contactTitle: "VP of Business Development",
        contactLinkedin: "https://www.linkedin.com/in/sara-mansoor-cloud",
        contactEmail: "sara@apexcloud.io",
        contactPhone: "+92 321 4455667",
        rawLinkedinNotes: "Leading B2B sales team of 6 SDRs. Posted last week: 'Hiring 4 more sales interns to scale outbound pipeline in GCC market!'. Looking for better tools for her team.",
        aiSummary: "Cloud infrastructure company aggressively expanding sales outbound into the UAE and Saudi market. Actively hiring sales interns and needs outbound automation.",
        painPoints: [
          "Sales interns spending 3-4 hours daily manually copying LinkedIn profiles",
          "Low reply rates on generic GCC cold emails",
          "Needs a unified portal for interns to track leads and schedule meetings",
        ],
        recommendedProductId: productId,
        recommendedAngle: "Pitch our Agentic AI Sales Outreach Suite to help her 6+ SDRs 5x their outbound productivity in the GCC market.",
        suggestedConnectionNote: "Hi Sara, saw Apex Cloud is scaling its outbound SDR team for the GCC market! We built a sales intelligence portal that helps interns 5x their qualified meeting bookings. Let's connect!",
        suggestedInMail: "Hi Sara, congratulations on Apex Cloud's expansion into the GCC! I know onboarding sales interns and maintaining high outreach quality is a challenge. Our AI Sales Portal provides interns with automated LinkedIn dossiers and 1-click meeting scheduling. Would love to share a 15-min demo this week.",
        suggestedEmail: "Subject: Scaling outbound for Apex Cloud's new SDRs\n\nHi Sara,\n\nI noticed you are hiring sales interns to drive outbound in the GCC region. When scaling an outbound team, the biggest bottleneck is usually the hours interns spend researching domains and writing cold messages.\n\nOur Sales Outreach Portal equips interns with instant LinkedIn intelligence, tailored pitch decks, and 1-click meeting booking.\n\nAre you available for a 15-minute walkthrough this Wednesday at 4 PM PKT?\n\nBest regards,\nSales Outreach Team",
        status: "OUTREACH_SENT",
        assignedIntern: "Hamza Tariq (Intern)",
        notes: "Sent connection request and customized InMail on LinkedIn.",
      },
      {
        companyName: "Zenith Pharma Laboratories",
        domain: "zenithpharma.com.pk",
        linkedinCompanyUrl: "https://www.linkedin.com/company/zenith-pharma",
        industry: "Pharmaceutical Manufacturing",
        companySize: "500-1000",
        location: "Islamabad / Hattar",
        contactName: "Dr. Bilal Aslam",
        contactTitle: "Director Supply Chain & Sourcing",
        contactLinkedin: "https://www.linkedin.com/in/bilal-aslam-pharma",
        contactEmail: "bilal.aslam@zenithpharma.com.pk",
        contactPhone: "+92 333 5551234",
        rawLinkedinNotes: "Heading raw material and API procurement for 3 manufacturing facilities. Recently participated in pharma expo on supply chain resilience.",
        aiSummary: "Large-scale pharmaceutical manufacturer with strict batch quality inspection and active packaging material sourcing across 3 plants.",
        painPoints: [
          "Active Pharmaceutical Ingredient (API) lead times fluctuating wildly",
          "Raw material price variations across suppliers going untracked",
          "Risk of batch delay due to quality inspection hold-ups",
        ],
        recommendedProductId: productId,
        recommendedAngle: "Pitch our AI Procurement & SAP Copilot to audit purchase price variance and forecast stock cover.",
        suggestedConnectionNote: "Dr. Bilal, following your insights on pharma API supply chain resilience. We have an AI copilot built specifically for manufacturing raw material forecasting. Pleasure to connect!",
        suggestedInMail: "Dr. Bilal, managing multi-plant API procurement with volatile lead times is tough. Our AI procurement assistant flags stockout risks and price variance before they impact production batches. Would you be open to a 20-min introductory discussion with our solutions engineer?",
        suggestedEmail: "Subject: AI Early-Warning for Zenith Pharma's API Sourcing\n\nDear Dr. Bilal,\n\nGiven the recent volatility in pharmaceutical API lead times, maintaining safe stock cover without excess working capital is a delicate balance.\n\nOur AI Procurement Copilot integrates with enterprise ERPs to track raw material run-rates and flag overdue shipments before batches are delayed.\n\nCould we arrange a 15-minute intro call this Thursday morning?\n\nSincerely,\nSales Outreach Team",
        status: "MEETING_BOOKED",
        assignedIntern: "Ayesha Khan (Intern)",
        notes: "Discovery demo confirmed for tomorrow at 2:30 PM with Senior AE.",
      },
    ]);
  }

  // 3. Seed Meetings if empty
  const meetingCount = await Meeting.countDocuments();
  if (meetingCount === 0) {
    const todayStr = new Date().toISOString().split("T")[0];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];

    await Meeting.create([
      {
        companyName: "Zenith Pharma Laboratories",
        contactName: "Dr. Bilal Aslam",
        contactEmail: "bilal.aslam@zenithpharma.com.pk",
        contactTitle: "Director Supply Chain & Sourcing",
        title: "Initial Product Demo: AI Procurement & Stock Cover Copilot",
        meetingType: "PRODUCT_DEMO",
        date: tomorrowStr,
        startTime: "14:30",
        durationMinutes: 30,
        hostName: "Senior Account Executive",
        hostRole: "Enterprise Solutions Lead",
        meetingLink: "https://meet.google.com/zenith-demo",
        agenda: "1. Overview of Zenith Pharma's 3-plant sourcing pain points\n2. Live demonstration of Stock Cover & Price Variance detection\n3. Q&A and technical evaluation timeline",
        prepBrief: {
          painPoints: [
            "API lead times fluctuating wildly",
            "Price variance across suppliers going untracked",
            "Inspection hold-ups delaying batches",
          ],
          pitchAngle: "Emphasize early stockout warning (<10 days cover) and automated audit of PO purchase price variance.",
          recommendedProduct: "Enterprise AI Procurement & Supply Chain Copilot",
          talkingPoints: [
            "Ask about their current ERP (SAP ECC vs Oracle)",
            "Highlight native Roman Urdu / English support for plant supervisors",
            "Mention zero banking data exposure guarantee",
          ],
        },
        status: "SCHEDULED",
        meetingNotes: "Booked by intern Ayesha Khan after LinkedIn InMail exchange.",
      },
      {
        companyName: "Apex Cloud Innovations",
        contactName: "Sara Mansoor",
        contactEmail: "sara@apexcloud.io",
        contactTitle: "VP of Business Development",
        title: "Discovery Call: Scaling GCC Outbound with AI Sales Portal",
        meetingType: "DISCOVERY_CALL",
        date: todayStr,
        startTime: "16:00",
        durationMinutes: 20,
        hostName: "Sales Director",
        hostRole: "Growth Lead",
        meetingLink: "https://meet.google.com/apex-sales-discovery",
        agenda: "1. Understand Apex Cloud's GCC target ICP and intern onboarding goals\n2. Review current manual LinkedIn research bottlenecks\n3. Walkthrough of automated research & InMail generator",
        prepBrief: {
          painPoints: [
            "Interns spending 4 hours daily copying LinkedIn data",
            "Low response rates on GCC cold emails",
          ],
          pitchAngle: "Demonstrate 5x outbound productivity and 1-click meeting scheduling for interns.",
          recommendedProduct: "Agentic AI Sales Outreach Suite",
          talkingPoints: [
            "Demonstrate pasting a target company LinkedIn URL to generate an instant pitch",
            "Review pricing for 6+ SDR seats",
          ],
        },
        status: "SCHEDULED",
        meetingNotes: "Sara replied on LinkedIn requesting a short discovery session today.",
      },
    ]);
  }

  // 4. Seed Intern Activity if empty
  const activityCount = await InternActivity.countDocuments();
  if (activityCount === 0) {
    await InternActivity.create([
      {
        internUsername: "ayesha.intern",
        internName: "Ayesha Khan",
        action: "MEETING_BOOKED",
        companyName: "Zenith Pharma Laboratories",
        details: "Booked 30-min Product Demo for tomorrow 2:30 PM with Dr. Bilal Aslam",
      },
      {
        internUsername: "hamza.intern",
        internName: "Hamza Tariq",
        action: "OUTREACH_SENT",
        companyName: "Apex Cloud Innovations",
        details: "Sent customized LinkedIn InMail & Connection note to VP of BD Sara Mansoor",
      },
      {
        internUsername: "ayesha.intern",
        internName: "Ayesha Khan",
        action: "AI_ENRICHED",
        companyName: "Nexus Retail Logistics",
        details: "AI synthesized company domain and generated cold email sequence for Head of Ops",
      },
      {
        internUsername: "hamza.intern",
        internName: "Hamza Tariq",
        action: "LEAD_CREATED",
        companyName: "Nexus Retail Logistics",
        details: "Added new prospect researched from LinkedIn search in Karachi",
      },
    ]);
  }
}
