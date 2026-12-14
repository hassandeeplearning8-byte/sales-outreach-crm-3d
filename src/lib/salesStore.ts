import fs from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";
import {
  loadOutreachLogsFromDisk,
  syncWorkbookToDisk,
  type OutreachLogItem,
} from "./excelStore";

// In-memory Sales Store: initialized from public/sample-leads.csv when MongoDB is unavailable

export interface ClientLeadItem {
  _id: string;
  companyName: string;
  domain: string;
  linkedinCompanyUrl?: string;
  industry: string;
  companySize: string;
  location: string;
  contactName: string;
  contactTitle: string;
  contactLinkedin?: string;
  contactEmail?: string;
  contactPhone?: string;
  rawLinkedinNotes?: string;
  aiSummary: string;
  painPoints: string[];
  recommendedProductId?: string;
  recommendedAngle: string;
  suggestedConnectionNote: string;
  suggestedInMail: string;
  suggestedEmail: string;
  status: "RESEARCHED" | "OUTREACH_SENT" | "MEETING_BOOKED" | "DEMO_HELD" | "QUALIFIED" | "CLOSED_WON" | "CLOSED_LOST";
  assignedIntern: string;
  dealValue?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductItem {
  _id: string;
  name: string;
  tagline: string;
  category: string;
  description: string;
  keyFeatures: string[];
  valuePropositions: string[];
  targetIcp: string[];
  pricingTiers: {
    starter: string;
    growth: string;
    enterprise: string;
  };
  pitchDeckSlides: Array<{
    title: string;
    subtitle: string;
    bullets: string[];
    statHighlight?: string;
    badge?: string;
  }>;
  battlecards: Array<{
    objection: string;
    rebuttal: string;
    keyAngle: string;
  }>;
  active: boolean;
}

export interface MeetingItem {
  _id: string;
  clientLeadId?: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactTitle?: string;
  title: string;
  meetingType: "DISCOVERY_CALL" | "PRODUCT_DEMO" | "TECHNICAL_DEEP_DIVE" | "PROPOSAL_REVIEW";
  date: string;
  startTime: string;
  durationMinutes: number;
  hostName: string;
  hostRole: string;
  meetingLink: string;
  agenda?: string;
  prepBrief?: {
    painPoints?: string[];
    pitchAngle?: string;
    recommendedProduct?: string;
    talkingPoints?: string[];
  };
  status: "SCHEDULED" | "COMPLETED" | "RESCHEDULED" | "NO_SHOW" | "CANCELLED";
  meetingNotes?: string;
  createdAt: string;
}

export interface ActivityItem {
  _id: string;
  internUsername: string;
  internName: string;
  action: "LEAD_CREATED" | "AI_ENRICHED" | "OUTREACH_SENT" | "MEETING_BOOKED" | "MEETING_COMPLETED";
  companyName: string;
  details: string;
  createdAt: string;
}

declare global {
  var __salesStore: {
    clients: ClientLeadItem[];
    products: ProductItem[];
    meetings: MeetingItem[];
    activities: ActivityItem[];
    outreachLogs?: OutreachLogItem[];
  } | undefined;
}

const VALID_LEAD_STATUSES: ClientLeadItem["status"][] = [
  "RESEARCHED",
  "OUTREACH_SENT",
  "MEETING_BOOKED",
  "DEMO_HELD",
  "QUALIFIED",
  "CLOSED_WON",
  "CLOSED_LOST",
];

function loadClientsFromSampleCsv(): ClientLeadItem[] {
  try {
    const csvPath = path.join(process.cwd(), "public", "sample-leads.csv");
    if (!fs.existsSync(csvPath)) return [];
    const csvText = fs.readFileSync(csvPath, "utf8");
    const workbook = XLSX.read(csvText, { type: "string" });
    const firstSheet = workbook.SheetNames[0];
    if (!firstSheet) return [];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[firstSheet], {
      defval: "",
    });
    const now = new Date().toISOString();

    return rows
      .map((row, idx): ClientLeadItem | null => {
        const companyName = String(row["Company Name"] || row.companyName || "").trim();
        const contactName = String(row["Contact Name"] || row.contactName || "").trim();
        if (!companyName || !contactName) return null;

        const domain = String(row["Domain"] || row.domain || "").trim() || "company.com";
        const industry = String(row["Industry"] || row.industry || "Technology & Services").trim();
        const contactTitle = String(row["Contact Title"] || row.contactTitle || "Decision Maker").trim();
        const contactEmail = String(row["Contact Email"] || row.contactEmail || "").trim();
        const contactPhone = String(row["Contact Phone"] || row.contactPhone || "").trim();
        const companySize = String(row["Company Size"] || row.companySize || "50-200").trim();
        const location = String(row["Location"] || row.location || "Global").trim();
        const assignedIntern = String(row["Assigned Intern"] || row.assignedIntern || "Unassigned").trim() || "Unassigned";
        const notes = String(row["Notes"] || row.notes || "").trim();
        const dealValue = Number(String(row["Deal Value"] || row.dealValue || 0).replace(/[^0-9.]/g, "")) || 0;

        const rawStatus = String(row["Stage"] || row["Pipeline Stage"] || row.status || "RESEARCHED")
          .trim()
          .toUpperCase()
          .replace(/\s+/g, "_") as ClientLeadItem["status"];
        const status = VALID_LEAD_STATUSES.includes(rawStatus) ? rawStatus : "RESEARCHED";

        const firstName = contactName.split(" ")[0] || contactName;

        return {
          _id: `csv_lead_${idx + 1}`,
          companyName,
          domain,
          industry,
          companySize,
          location,
          contactName,
          contactTitle,
          contactEmail,
          contactPhone,
          aiSummary:
            notes ||
            `${companyName} is a ${companySize}-person ${industry} organization in ${location} evaluating AI automation for outbound & operations.`,
          painPoints: [
            notes || `Manual operational bottlenecks across ${industry} workflows`,
            "Slow turnaround on multi-vendor / candidate evaluations",
            "Need for automated qualification and pipeline visibility",
          ],
          recommendedAngle: `Tailored AI Agent deployment for ${companyName} (${industry}) to cut manual cycle time by 70%.`,
          suggestedConnectionNote: `Hi ${firstName}, noticed ${companyName}'s growth in ${industry}. We help ${industry} teams automate manual workflows and scale qualified pipelines. Would love to connect!`,
          suggestedInMail: `Subject: Automating ${industry} workflows at ${companyName}\n\nHi ${firstName},\n\n${notes || `We work with ${industry} leaders to automate repetitive screening and procurement cycles.`}\n\nOpen to a quick 15-minute discovery call this week?`,
          suggestedEmail: `Subject: ${companyName} - AI Automation Opportunity\n\nHi ${firstName},\n\nI researched ${companyName} and noticed your focus on ${industry} in ${location}. We help teams like yours eliminate manual bottlenecks.\n\nWould you be open to a 15-minute walkthrough?\n\nBest regards,\nSales Outreach Team`,
          status,
          assignedIntern,
          dealValue,
          notes,
          createdAt: now,
          updatedAt: now,
        };
      })
      .filter((item): item is ClientLeadItem => item !== null);
  } catch (err) {
    console.error("Failed to load public/sample-leads.csv:", err);
    return [];
  }
}

function initializeStore() {
  const clients = loadClientsFromSampleCsv();
  const todayStr = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const meetingTimes = ["10:00", "14:30", "16:00", "11:30", "15:00"];

  const meetings: MeetingItem[] = clients
    .filter((c) => c.status === "MEETING_BOOKED" || c.status === "DEMO_HELD")
    .map((c, idx) => ({
      _id: `csv_meet_${idx + 1}`,
      clientLeadId: c._id,
      companyName: c.companyName,
      contactName: c.contactName,
      contactEmail: c.contactEmail || `contact@${c.domain}`,
      contactTitle: c.contactTitle,
      title: `${c.companyName} — ${c.status === "DEMO_HELD" ? "Product Demo" : "Discovery Call"}`,
      meetingType: c.status === "DEMO_HELD" ? "PRODUCT_DEMO" : "DISCOVERY_CALL",
      date: idx < 2 ? todayStr : tomorrow,
      startTime: meetingTimes[idx % meetingTimes.length],
      durationMinutes: 30,
      hostName: c.assignedIntern !== "Unassigned" ? c.assignedIntern : "Sales Lead",
      hostRole: "Account Executive",
      meetingLink: `https://meet.google.com/dc-${(idx + 1).toString().padStart(3, "0")}-demo`,
      agenda: c.notes || `Review ${c.industry} automation use cases and ROI.`,
      prepBrief: {
        painPoints: c.painPoints,
        pitchAngle: c.recommendedAngle,
        recommendedProduct: c.industry === "Healthcare" || c.industry === "B2B SaaS / Cloud" ? "HR Agent" : "Procurement Agent",
        talkingPoints: [
          `Confirm ${c.companyName}'s current team workflow and bottlenecks`,
          "Walk through live AI agent demo",
          "Align on pilot timeline and success metrics",
        ],
      },
      status: c.status === "DEMO_HELD" ? "COMPLETED" : "SCHEDULED",
      createdAt: new Date().toISOString(),
    }));

  const activities: ActivityItem[] = clients.slice(0, 8).map((c, idx) => ({
    _id: `csv_act_${idx + 1}`,
    internUsername: c.assignedIntern !== "Unassigned" ? c.assignedIntern : "admin",
    internName: c.assignedIntern !== "Unassigned" ? c.assignedIntern : "Admin",
    action:
      c.status === "MEETING_BOOKED"
        ? "MEETING_BOOKED"
        : c.status === "OUTREACH_SENT"
          ? "OUTREACH_SENT"
          : "LEAD_CREATED",
    companyName: c.companyName,
    details: c.notes || `Loaded from sample-leads.csv (${c.status})`,
    createdAt: new Date(Date.now() - idx * 3600000).toISOString(),
  }));

  const products: ProductItem[] = [
    {
      _id: "prod_hr_agent",
      name: "HR Agent",
      tagline: "Autonomous recruitment, resume screening, candidate scheduling & employee onboarding",
      category: "Human Resources & Talent Intelligence",
      description:
        "An autonomous AI HR agent that screens hundreds of candidate resumes against role rubrics in seconds, conducts conversational pre-screening on WhatsApp & Web, automates interview scheduling, and answers employee policy queries 24/7.",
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
          rebuttal:
            "Great! We plug directly into Greenhouse, Lever, or Workday rather than replacing them. The agent sits on top and syncs two-way so your team keeps its existing source of truth.",
          keyAngle: "Typical integration takes days, not months.",
        },
        {
          objection: "Price / Budget",
          rebuttal:
            "Anchor on the cost of open positions: every unfilled engineer or SDR costs thousands in lost velocity. Most teams recover the monthly fee in saved recruiter hours within week two.",
          keyAngle: "Starter tier is less than half the cost of one agency placement.",
        },
        {
          objection: "Data Privacy & Security",
          rebuttal:
            "Candidate resumes are processed with bank-grade encryption, zero retention training, and role-based access control. Full audit logs are available on every screening decision.",
          keyAngle: "Offer security questionnaire and compliance docs up front.",
        },
      ],
      active: true,
    },
    {
      _id: "prod_procurement_agent",
      name: "Procurement Agent",
      tagline: "AI procurement & stock cover copilot for multi-vendor sourcing",
      category: "Supply Chain & Enterprise Procurement",
      description:
        "An AI procurement copilot that generates RFQs, compares vendor quotes, forecasts stock cover and reorder points, and routes purchase approvals, so buyers spend time negotiating instead of chasing spreadsheets.",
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
          rebuttal:
            "We don't replace your ERP; we become the intelligent frontline. Buyers interact with the agent via chat or web, and all approved POs sync automatically back into your ERP ledger.",
          keyAngle: "Eliminates manual ERP data re-entry.",
        },
        {
          objection: "What if AI orders the wrong quantity?",
          rebuttal:
            "Humans always stay in control. The agent suggests optimal reorder points and draft POs, but every purchase requires human approval through your standard sign-off matrix.",
          keyAngle: "Strict approval gates with zero unverified automated spending.",
        },
        {
          objection: "Timing / Not ready for AI",
          rebuttal:
            "Start with a single SKU category or single warehouse for a 14-day proof of concept. No complex ERP overhaul needed to see immediate supplier quote comparisons.",
          keyAngle: "Zero-risk pilot with measurable time savings.",
        },
      ],
      active: true,
    },
    {
      _id: "prod_outbound_copilot",
      name: "Outbound Sales Copilot",
      tagline: "Autonomous LinkedIn prospect research, personalized InMail & meeting booking",
      category: "Revenue Operations & Outbound AI",
      description:
        "An AI outbound enablement suite that profiles target accounts from LinkedIn and company domains, drafts hyper-personalized connection notes and cold email sequences, and arms SDRs with live objection battlecards.",
      keyFeatures: [
        "1-Click Company & Decision-Maker Dossier Generation",
        "Hyper-Personalized LinkedIn Note, InMail & Cold Email Writer",
        "Automated Discovery Call Prep Briefs for Account Executives",
        "Real-Time Objection Handling & Competitor Battlecards",
        "Pipeline Velocity & SDR Quota Analytics",
      ],
      valuePropositions: [
        "Increases qualified discovery meetings booked by 3.2x",
        "Cuts account research time from 25 minutes to 30 seconds",
        "Ramps new SDRs and sales interns to full quota in 5 days",
      ],
      targetIcp: [
        "B2B SaaS and AI teams scaling outbound SDR pods",
        "Enterprise sales organizations expanding into new regions",
        "Founders and RevOps leaders seeking predictable pipeline",
      ],
      pricingTiers: {
        starter: "$399 / mo",
        growth: "$999 / mo",
        enterprise: "Custom Quote",
      },
      pitchDeckSlides: [
        {
          title: "Why Teams Switch",
          subtitle: "1 / 3 • THE PROBLEM",
          bullets: [
            "SDRs spend 60% of their day researching instead of selling",
            "Generic cold outreach templates get ignored (<2% reply rate)",
            "New reps take months to master product pitches and objections",
          ],
          statHighlight: "25 Min",
          badge: "Manual Research / Lead",
        },
        {
          title: "Meet Outbound Sales Copilot",
          subtitle: "2 / 3 • THE SOLUTION",
          bullets: [
            "Instant AI account dossiers with tailored pain points & angles",
            "Channel-ready LinkedIn notes (<300 chars) and InMail drafts",
            "Live objection battlecards & automated AE meeting prep briefs",
          ],
          statHighlight: "3.2x",
          badge: "More Meetings Booked",
        },
        {
          title: "ROI & Investment",
          subtitle: "3 / 3 • PRICING & VALUE",
          bullets: [
            "Cuts prospect research from 25 minutes to 30 seconds",
            "Ramps new SDRs to full productivity in under 1 week",
            "Plans: Starter $399/mo • Growth $999/mo • Enterprise Custom",
          ],
          statHighlight: "5 Days",
          badge: "SDR Ramp Time",
        },
      ],
      battlecards: [
        {
          objection: "We already use Apollo / Outreach / Salesloft",
          rebuttal:
            "Sequencers send emails, but they don't do deep account research or coach reps on live objections. We feed hyper-personalized dossiers and messaging straight into your existing workflow.",
          keyAngle: "Better inputs = 3x higher reply rates on your existing sequencer.",
        },
        {
          objection: "AI-written outreach sounds robotic",
          rebuttal:
            "Our copilot synthesizes real company signals—industry, headcount, and specific operational pain points—so every message reads like a senior AE spent 20 minutes researching.",
          keyAngle: "Signal-backed personalization, never generic templates.",
        },
      ],
      active: true,
    },
  ];

  return {
    clients,
    products,
    meetings,
    activities,
    outreachLogs: loadOutreachLogsFromDisk(),
  };
}

if (!global.__salesStore) {
  global.__salesStore = initializeStore();
}

export const salesStore = {
  getClients(search?: string, status?: string): ClientLeadItem[] {
    let list = global.__salesStore?.clients || [];
    if (status && status !== "ALL") {
      list = list.filter((c) => c.status === status);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.companyName.toLowerCase().includes(q) ||
          c.domain.toLowerCase().includes(q) ||
          c.contactName.toLowerCase().includes(q) ||
          c.industry.toLowerCase().includes(q)
      );
    }
    return list;
  },

  getClientById(id: string): ClientLeadItem | undefined {
    return global.__salesStore?.clients.find((c) => c._id === id);
  },

  addClient(data: Omit<ClientLeadItem, "_id" | "createdAt" | "updatedAt">): ClientLeadItem {
    const item: ClientLeadItem = {
      ...data,
      _id: `lead_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    global.__salesStore?.clients.unshift(item);
    return item;
  },

  addClientsBatch(items: Omit<ClientLeadItem, "_id" | "createdAt" | "updatedAt">[]): ClientLeadItem[] {
    if (!global.__salesStore) global.__salesStore = initializeStore();
    const now = new Date().toISOString();
    const created = items.map((data, idx) => ({
      ...data,
      _id: `lead_${Date.now()}_${idx}_${Math.random().toString(36).substr(2, 4)}`,
      createdAt: now,
      updatedAt: now,
    }));
    global.__salesStore.clients.unshift(...created);
    return created;
  },

  updateClient(id: string, updates: Partial<ClientLeadItem>): ClientLeadItem | null {
    const idx = global.__salesStore?.clients.findIndex((c) => c._id === id) ?? -1;
    if (idx === -1) return null;
    const current = global.__salesStore!.clients[idx];
    const updated = { ...current, ...updates, updatedAt: new Date().toISOString() };
    global.__salesStore!.clients[idx] = updated;
    return updated;
  },

  deleteClient(id: string): boolean {
    const lenBefore = global.__salesStore?.clients.length || 0;
    if (!global.__salesStore) return false;
    global.__salesStore.clients = global.__salesStore.clients.filter((c) => c._id !== id);
    return global.__salesStore.clients.length < lenBefore;
  },

  getProducts(): ProductItem[] {
    return (global.__salesStore?.products || []).filter((p) => p.active !== false);
  },

  getProductById(id: string): ProductItem | undefined {
    return global.__salesStore?.products.find((p) => p._id === id);
  },

  addProduct(data: Omit<ProductItem, "_id">): ProductItem {
    if (!global.__salesStore) global.__salesStore = initializeStore();
    const item: ProductItem = {
      ...data,
      _id: `prod_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      active: true,
    };
    global.__salesStore.products.push(item);
    return item;
  },

  deleteProduct(id: string): boolean {
    if (!global.__salesStore) return false;
    const lenBefore = global.__salesStore.products.length;
    global.__salesStore.products = global.__salesStore.products.filter((p) => p._id !== id);
    return global.__salesStore.products.length < lenBefore;
  },

  addBattlecard(productId: string, battlecard: { objection: string; rebuttal: string; keyAngle: string }): boolean {
    if (!global.__salesStore) return false;
    const prod = global.__salesStore.products.find((p) => p._id === productId);
    if (!prod) return false;
    if (!prod.battlecards) prod.battlecards = [];
    prod.battlecards.push(battlecard);
    return true;
  },

  getMeetings(status?: string): MeetingItem[] {
    let list = global.__salesStore?.meetings || [];
    if (status && status !== "ALL") {
      list = list.filter((m) => m.status === status);
    }
    return list;
  },

  getMeetingById(id: string): MeetingItem | undefined {
    return global.__salesStore?.meetings.find((m) => m._id === id);
  },

  addMeeting(data: Omit<MeetingItem, "_id" | "createdAt">): MeetingItem {
    const item: MeetingItem = {
      ...data,
      _id: `meet_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      createdAt: new Date().toISOString(),
    };
    global.__salesStore?.meetings.unshift(item);
    return item;
  },

  updateMeeting(id: string, updates: Partial<MeetingItem>): MeetingItem | null {
    const idx = global.__salesStore?.meetings.findIndex((m) => m._id === id) ?? -1;
    if (idx === -1) return null;
    const current = global.__salesStore!.meetings[idx];
    const updated = { ...current, ...updates };
    global.__salesStore!.meetings[idx] = updated;
    return updated;
  },

  deleteMeeting(id: string): boolean {
    const lenBefore = global.__salesStore?.meetings.length || 0;
    if (!global.__salesStore) return false;
    global.__salesStore.meetings = global.__salesStore.meetings.filter((m) => m._id !== id);
    return global.__salesStore.meetings.length < lenBefore;
  },

  getActivities(): ActivityItem[] {
    return global.__salesStore?.activities || [];
  },

  addActivity(data: Omit<ActivityItem, "_id" | "createdAt">): ActivityItem {
    const item: ActivityItem = {
      ...data,
      _id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      createdAt: new Date().toISOString(),
    };
    global.__salesStore?.activities.unshift(item);
    return item;
  },

  getOutreachLogs(): OutreachLogItem[] {
    if (!global.__salesStore) global.__salesStore = initializeStore();
    if (!global.__salesStore.outreachLogs) {
      global.__salesStore.outreachLogs = loadOutreachLogsFromDisk();
    }
    return global.__salesStore.outreachLogs;
  },

  addOutreachLog(data: Omit<OutreachLogItem, "_id" | "sentAt">): OutreachLogItem {
    if (!global.__salesStore) global.__salesStore = initializeStore();
    if (!global.__salesStore.outreachLogs) {
      global.__salesStore.outreachLogs = loadOutreachLogsFromDisk();
    }
    const item: OutreachLogItem = {
      ...data,
      _id: `out_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      sentAt: new Date().toISOString(),
    };
    global.__salesStore.outreachLogs.unshift(item);
    try {
      this.syncToExcel();
    } catch (err) {
      console.error("Failed to auto-sync CRM workbook to Excel:", err);
    }
    return item;
  },

  syncToExcel() {
    if (!global.__salesStore) global.__salesStore = initializeStore();
    return syncWorkbookToDisk(
      global.__salesStore.clients,
      global.__salesStore.outreachLogs || [],
      global.__salesStore.meetings
    );
  },
};
