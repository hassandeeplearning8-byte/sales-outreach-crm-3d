"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface PitchDeckSlide {
  title: string;
  subtitle: string;
  bullets: string[];
  statHighlight?: string;
  badge?: string;
}

interface Battlecard {
  objection: string;
  rebuttal: string;
  keyAngle: string;
}

interface Product {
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
  pitchDeckSlides: PitchDeckSlide[];
  battlecards: Battlecard[];
}

interface SimpleTemplate {
  channel: string;
  channelBadge: string;
  badgeBg: string;
  badgeColor: string;
  title: string;
  subject?: string;
  content: string;
  tip: string;
}

const PRODUCT_DATA: Record<string, {
  templates: SimpleTemplate[];
  conversationSteps: Array<{
    step: string;
    title: string;
    whenToSend: string;
    script: string;
    tip: string;
  }>;
}> = {
  "prod-001": {
    templates: [
      {
        channel: "LinkedIn Note",
        channelBadge: "Connection Request (<300 chars)",
        badgeBg: "#EFF6FF",
        badgeColor: "#1D4ED8",
        title: "Cold Connection Request (HR & Talent)",
        content: "Hi [Name], saw you lead talent acquisition at [Company]. Most recruiters spend 70% of their day opening PDFs and manually scheduling initial screens. We built an autonomous HR agent that pre-screens resumes in 30 seconds. Would love to connect!",
        tip: "Keep under 260 characters so it fits on mobile screens without being cut off.",
      },
      {
        channel: "LinkedIn InMail",
        channelBadge: "LinkedIn InMail / DM",
        badgeBg: "#FFFBEB",
        badgeColor: "#B45309",
        title: "Direct InMail Pitch (3 Sentences)",
        content: "Hi [Name],\n\nNoticed [Company] is actively hiring across teams. When job posts receive 400+ applications, manual resume screening creates a 3-week bottleneck while top talent accepts competing offers.\n\nOur Autonomous HR Agent scores applicant CVs against your rubric in 60 seconds and conducts 24/7 pre-screening over WhatsApp, cutting time-to-hire from 28 days to 6 days.\n\nCould we arrange a brief 10-minute preview this Thursday at 3 PM PKT?",
        tip: "Always end with one low-friction question offering a specific day and time.",
      },
      {
        channel: "Cold Email",
        channelBadge: "Email Outreach",
        badgeBg: "#ECFDF5",
        badgeColor: "#047857",
        title: "Executive Cold Email",
        subject: "Eliminating resume screening backlog at [Company]",
        content: "Hi [Name],\n\nI was reviewing [Company]'s open roles and noticed your hiring push. Most talent leads tell us their recruiters burn 15+ hours a week reviewing unqualified applications.\n\nOur Autonomous HR Agent:\n• Evaluates 500+ resumes against role scorecards in 60 seconds\n• Conducts automated WhatsApp pre-screening (verifying salary, notice period & tech fit)\n• Schedules the top 5% directly onto hiring managers' calendars with zero back-and-forth\n\nCould we jump on a 15-minute call this Thursday at 2:30 PM to explore if this could accelerate [Company]'s talent pipeline?\n\nBest regards,\n[Your Name]",
        tip: "Use the 3 bullet points to make the email effortless to scan on a smartphone.",
      },
      {
        channel: "Follow-up",
        channelBadge: "Re-engagement",
        badgeBg: "#F5F3FF",
        badgeColor: "#6D28D9",
        title: "9-Word Chat Follow-Up",
        content: "Hi [Name], are you still looking to eliminate recruitment bottlenecks for [Company] this quarter?",
        tip: "Send this 4-5 days after no reply. It feels authentic and generates the highest reply rate.",
      },
    ],
    conversationSteps: [
      {
        step: "Step 1",
        title: "The Role Bottleneck Icebreaker",
        whenToSend: "Send 2-4 hours after they accept your LinkedIn connection request.",
        script: "Thanks for connecting, [Name]! Curious, what role at [Company] is currently taking the longest to screen and fill?",
        tip: "Never pitch in your very first message. Ask one casual open question to start dialogue.",
      },
      {
        step: "Step 2",
        title: "Validate & Share 1 Proof Point",
        whenToSend: "Send after the prospect replies with their current approach.",
        script: "Makes total sense. We found recruitment teams cut screening time by 75% once our HR agent handled initial salary and technical vetting on WhatsApp. That's why we built it.",
        tip: "Acknowledge their answer first, then share a single compelling proof point.",
      },
      {
        step: "Step 3",
        title: "The Frictionless Meeting Close",
        whenToSend: "Send when they acknowledge the challenge or express curiosity.",
        script: "Would you be open to testing the candidate screening bot live on your smartphone this Thursday at 2:30 PM PKT?",
        tip: "Always offer two specific time slots so they just have to pick one.",
      },
      {
        step: "Step 4",
        title: "Handling: 'Just send me a PDF or brochure'",
        whenToSend: "Send if the prospect asks for material instead of a call.",
        script: "I'd be happy to! But seeing the WhatsApp candidate qualification live takes only 10 minutes and shows the real candidate experience. How does Thursday at 3 PM look?",
        tip: "Politely re-frame why a quick live preview saves them time.",
      },
    ],
  },
  "prod-002": {
    templates: [
      {
        channel: "LinkedIn Note",
        channelBadge: "Connection Request (<300 chars)",
        badgeBg: "#EFF6FF",
        badgeColor: "#1D4ED8",
        title: "Supply Chain & Sourcing Note",
        content: "Hi [Name], following your procurement leadership at [Company]. Managing multi-plant inventory without real-time stockout alerts often leads to costly production pauses. We built an autonomous procurement agent for ERPs. Pleasure to connect!",
        tip: "Uses exact enterprise keywords: stock cover, ERP, production downtime.",
      },
      {
        channel: "LinkedIn InMail",
        channelBadge: "LinkedIn InMail / DM",
        badgeBg: "#FFFBEB",
        badgeColor: "#B45309",
        title: "PO Variance & Stock Cover Pitch",
        content: "Dear [Name],\n\nManaging raw material procurement across facilities under volatile lead times makes safe stock cover tricky. Manual PO checks often let supplier quote price variances slip through.\n\nOur Autonomous Procurement Agent connects to ERPs (SAP, Oracle, Odoo) to flag stockout risks (<10 days cover) and alert buyers to quote price variances before purchase orders are issued.\n\nCould we arrange a 15-minute briefing with our solutions lead this Thursday at 3 PM?",
        tip: "Focuses on preventing production halts and stopping price leakage.",
      },
      {
        channel: "Cold Email",
        channelBadge: "Email Outreach",
        badgeBg: "#ECFDF5",
        badgeColor: "#047857",
        title: "Executive Procurement Briefing",
        subject: "Early-warning procurement intelligence for [Company]",
        content: "Dear [Name],\n\nSourcing raw materials across multiple facilities under fluctuating lead times often forces buyers into excess buffer stock or unexpected delays.\n\nOur Autonomous Procurement Agent:\n1. Alerts supervisors when material stock cover drops below 10 days\n2. Audits supplier purchase price variances in real-time\n3. Protects sensitive enterprise data with zero external model training\n\nWould you be open to a 15-minute briefing next Tuesday at 11 AM PKT?\n\nSincerely,\n[Your Name]",
        tip: "Speaks directly to plant managers and procurement directors.",
      },
      {
        channel: "Follow-up",
        channelBadge: "Re-engagement",
        badgeBg: "#F5F3FF",
        badgeColor: "#6D28D9",
        title: "9-Word Chat Follow-Up",
        content: "Hi [Name], are you still looking to optimize supplier lead times and stock cover for [Company]?",
        tip: "Send 4-5 days after no reply.",
      },
    ],
    conversationSteps: [
      {
        step: "Step 1",
        title: "Confirm ERP & Facility Footprint",
        whenToSend: "After connection is accepted.",
        script: "Thanks for connecting, [Name]! Following your work across [Company]'s facilities. Are your procurement teams primarily running SAP ECC, Oracle, or Odoo for purchase order tracking?",
        tip: "Confirm their ERP environment before talking about features.",
      },
      {
        step: "Step 2",
        title: "The Stockout Early-Warning Hook",
        whenToSend: "When they confirm their setup or pain point.",
        script: "Understood. Most directors tell us plant managers still rely on manual spreadsheets to calculate safety stock cover. Our agent gives a 10-day early warning before batches get delayed.",
        tip: "Emphasize early warning rather than replacing their existing system.",
      },
      {
        step: "Step 3",
        title: "Hand-off to Senior Solutions Engineer",
        whenToSend: "To book the technical meeting.",
        script: "I'd love to connect you with our Senior Solutions Architect for a 20-minute architectural walkthrough. Does Thursday at 2:30 PM PKT work?",
        tip: "As an intern, hand off deep ERP technical demos to the Senior AE.",
      },
    ],
  },
  "prod-003": {
    templates: [
      {
        channel: "LinkedIn Note",
        channelBadge: "Connection Request (<300 chars)",
        badgeBg: "#EFF6FF",
        badgeColor: "#1D4ED8",
        title: "Modern Web & AI Note",
        content: "Hi [Name], admired your brand growth at [Company]. Most corporate websites lose 98% of visitors because traditional contact forms create friction. We build modern websites bundled with an embedded 24/7 AI agent that books calls. Great to connect!",
        tip: "Touches on website visitor drop-off and instant AI conversion.",
      },
      {
        channel: "LinkedIn InMail",
        channelBadge: "LinkedIn InMail / DM",
        badgeBg: "#FFFBEB",
        badgeColor: "#B45309",
        title: "Website Visitor Conversion Pitch",
        content: "Hi [Name],\n\nReviewing [Company]'s digital presence—you have a great offering, but static website contact forms typically convert under 2% of visitors while the other 98% bounce without a word.\n\nWe build ultra-fast, modern websites paired with an embedded 24/7 AI Agent that answers visitor questions in 2 seconds and qualifies them directly into booked calendar meetings.\n\nCould we share a 10-minute interactive preview of what this looks like for [Company] this Wednesday at 3 PM PKT?",
        tip: "Contrasts a static 2% form against a 24/7 interactive booking agent.",
      },
      {
        channel: "Cold Email",
        channelBadge: "Email Outreach",
        badgeBg: "#ECFDF5",
        badgeColor: "#047857",
        title: "Executive Website Conversion Briefing",
        subject: "Quick question regarding [Company] website conversion rate",
        content: "Hi [Name],\n\nI was looking through [Company]'s website and noticed you have great traction. However, static web pages without real-time engagement lose the vast majority of interested buyers.\n\nOur Website & AI Agent Suite:\n• Delivers sub-second loading speed with modern, interactive UI aesthetics\n• Embeds an autonomous AI Agent trained on your company's exact services\n• Captures visitor intent 24/7 and books qualified discovery calls automatically\n\nCould we jump on a brief 15-minute call this Thursday at 2:30 PM to show you a live concept for [Company]?\n\nBest regards,\n[Your Name]",
        tip: "Focus on how many visitors they are currently losing to passive contact forms.",
      },
      {
        channel: "Follow-up",
        channelBadge: "Re-engagement",
        badgeBg: "#F5F3FF",
        badgeColor: "#6D28D9",
        title: "9-Word Chat Follow-Up",
        content: "Hi [Name], are you still exploring ways to double inbound leads from [Company]'s website this quarter?",
        tip: "Casual and high reply rate.",
      },
    ],
    conversationSteps: [
      {
        step: "Step 1",
        title: "Ask About Current Inbound Lead Flow",
        whenToSend: "After connection is accepted.",
        script: "Thanks for connecting, [Name]! Love what [Company] is building. Are most of your inbound leads coming directly through your website form or LinkedIn right now?",
        tip: "Get them to state where their website traffic goes.",
      },
      {
        step: "Step 2",
        title: "The 98% Bounce Stat Hook",
        whenToSend: "When they reply about website inquiries.",
        script: "Makes sense. Most founders tell us 95%+ of traffic bounces without filling out forms. When we embedded our 24/7 AI agent, inbound booked discovery calls doubled within 14 days.",
        tip: "Share a clean proof point before asking for the demo.",
      },
      {
        step: "Step 3",
        title: "Offer Interactive Concept Preview",
        whenToSend: "To schedule the demo call.",
        script: "Would you be open to a quick 10-minute preview on Thursday at 3 PM PKT? I'll screenshare a live prototype of what your site looks like with the agent embedded.",
        tip: "Offer a customized prototype to make the call irresistible.",
      },
    ],
  },
  "prod-004": {
    templates: [
      {
        channel: "LinkedIn Note",
        channelBadge: "Connection Request (<300 chars)",
        badgeBg: "#EFF6FF",
        badgeColor: "#1D4ED8",
        title: "Omnichannel Sales Note",
        content: "Hi [Name], following your growth at [Company]. Inquiries coming in on WhatsApp and apps after business hours usually wait 12+ hours for a reply, losing hot buyers. We built an AI Sales Agent that closes deals 24/7. Pleasure to connect!",
        tip: "Focuses on after-hours lead leakage across WhatsApp and Mobile Apps.",
      },
      {
        channel: "LinkedIn InMail",
        channelBadge: "LinkedIn InMail / DM",
        badgeBg: "#FFFBEB",
        badgeColor: "#B45309",
        title: "24/7 Omnichannel Sales Pitch",
        content: "Hi [Name],\n\nNoticed [Company] receives high customer inquiry volumes. When prospects message on WhatsApp or mobile apps after hours, delayed replies cause 60% of buyers to purchase from a competitor.\n\nOur Omnichannel AI Sales Agent engages leads in 3 seconds across Web, Mobile App & WhatsApp, answers objections, shares product quotes, and schedules discovery calls 24/7.\n\nWould you be open to testing a live WhatsApp demo on your phone this Thursday at 3 PM PKT?",
        tip: "Immediate smartphone demo offer.",
      },
      {
        channel: "Cold Email",
        channelBadge: "Email Outreach",
        badgeBg: "#ECFDF5",
        badgeColor: "#047857",
        title: "Executive Omnichannel Sales Briefing",
        subject: "3-second WhatsApp & App lead qualification for [Company]",
        content: "Hi [Name],\n\nWhen scaling sales, handling inquiries across Web, Mobile App, and WhatsApp creates response lag—especially during evenings and weekends when 40% of inbound buyers reach out.\n\nOur Omnichannel AI Sales Agent:\n• Responds in under 3 seconds across Web, Mobile App & WhatsApp\n• Handles complex product FAQs and qualifies customer budget\n• Seamlessly hands off hot buyers to your human sales reps with full chat transcripts\n\nCould we jump on a short 15-minute call this Thursday at 3 PM to test the agent live on your smartphone?\n\nBest regards,\n[Your Name]",
        tip: "Addresses the weekend/evening customer loss problem.",
      },
      {
        channel: "Follow-up",
        channelBadge: "Re-engagement",
        badgeBg: "#F5F3FF",
        badgeColor: "#6D28D9",
        title: "9-Word Chat Follow-Up",
        content: "Hi [Name], are you still looking to automate 24/7 WhatsApp and app sales inquiries for [Company]?",
        tip: "Short and direct.",
      },
    ],
    conversationSteps: [
      {
        step: "Step 1",
        title: "Discover Highest Friction Channel",
        whenToSend: "After connection is accepted.",
        script: "Thanks for connecting, [Name]! Quick question—is [Company] getting more customer inquiries through WhatsApp, mobile app, or website chat right now?",
        tip: "Discover their channel mix.",
      },
      {
        step: "Step 2",
        title: "The 3-Second WhatsApp Hook",
        whenToSend: "When they confirm inquiry volume.",
        script: "Makes total sense. We found when responses happen in 3 seconds instead of 45 minutes, WhatsApp conversion rates typically triple. That's why we automated omnichannel qualification.",
        tip: "Emphasize response speed and conversion multiplier.",
      },
      {
        step: "Step 3",
        title: "Send Live Phone Test",
        whenToSend: "To book the demo.",
        script: "Would you be open to a 10-minute demo on Wednesday at 11 AM PKT where you can text the agent live on WhatsApp and test it yourself?",
        tip: "Interactive live smartphone testing.",
      },
    ],
  },
};

function getProduct3DIcon(id: string) {
  if (id === "prod-001") return "/product/6.png"; // HR Agent
  if (id === "prod-002") return "/product/5.png"; // Procurement Agent
  if (id === "prod-003") return "/product/9.png"; // Website and AI Agent
  if (id === "prod-004") return "/product/7.png"; // Sales Agent - Web - App - Whatsapp
  return "/product/4.png";
}

function getTemplate3DIcon(channelBadge: string, title: string) {
  const t = (channelBadge + " " + title).toLowerCase();
  if (t.includes("connection")) return "/product/5.png";
  if (t.includes("inmail") || t.includes("linkedin")) return "/product/4.png";
  if (t.includes("email")) return "/product/9.png";
  return "/product/6.png";
}

export default function SimpleProductPlaybookPage() {
  const params = useParams();
  const productId = (params?.id as string) || "prod-001";

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"TEMPLATES" | "CONVERSATIONS" | "OBJECTIONS">("TEMPLATES");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Accordion open/collapse states (click to open, collapsed by default)
  const [openTemplates, setOpenTemplates] = useState<number[]>([]);
  const [openSteps, setOpenSteps] = useState<number[]>([]);
  const [openObjections, setOpenObjections] = useState<number[]>([]);

  const toggleTemplate = (idx: number) => {
    setOpenTemplates(prev => prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]);
  };

  const toggleStep = (idx: number) => {
    setOpenSteps(prev => prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]);
  };

  const toggleObjection = (idx: number) => {
    setOpenObjections(prev => prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]);
  };

  // Pitch Deck Modal state
  const [deckOpen, setDeckOpen] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  async function fetchProduct() {
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${productId}`);
      const data = await res.json();
      if (data.success && data.data) {
        setProduct(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleCopy(text: string, index: number) {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  }

  const playbook = PRODUCT_DATA[productId] || PRODUCT_DATA["prod-001"];

  if (loading) {
    return (
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "#F8FAFC" }}>
        <div style={{ textAlign: "center", color: "#64748B" }}>
          <div style={{
            display: "inline-block", width: 28, height: 28, border: "2.5px solid #E2E8F0",
            borderTopColor: "#0F172A", borderRadius: "50%", animation: "spin 0.8s linear infinite"
          }} />
          <p style={{ marginTop: 10, fontSize: 13 }}>Loading playbook...</p>
          <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ padding: 40, textAlign: "center" }}>
        <p>Product not found</p>
        <Link href="/products" style={{ color: "#2563EB" }}>← Back to Products</Link>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "20px 28px", background: "#F8FAFC" }}>
      {/* ── Top Bar: Back link + Actions ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Link
          href="/products"
          style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            color: "#475569", fontSize: 13, fontWeight: 600, textDecoration: "none"
          }}
        >
          ← Back to Products
        </Link>

        <div style={{ display: "flex", gap: 8 }}>
          {product.pitchDeckSlides && product.pitchDeckSlides.length > 0 && (
            <button
              onClick={() => {
                setCurrentSlideIndex(0);
                setDeckOpen(true);
              }}
              style={{
                background: "#FFFFFF", color: "#0F172A", border: "1px solid #CBD5E1",
                borderRadius: 8, padding: "6px 12px", fontSize: 12.5, fontWeight: 600,
                cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5
              }}
            >
              <span>View</span> Pitch Deck
            </button>
          )}

          <Link
            href={`/meetings?product=${encodeURIComponent(product.name)}`}
            style={{
              background: "#10B981", color: "#FFFFFF", textDecoration: "none",
              borderRadius: 8, padding: "6px 14px", fontSize: 12.5, fontWeight: 600,
              display: "inline-flex", alignItems: "center", gap: 5
            }}
          >
            <span>Schedule</span> Book Demo
          </Link>
        </div>
      </div>

      {/* ── Clean Header Card with 3D Icon ── */}
      <div style={{
        background: "#FFFFFF", borderRadius: 14, border: "1px solid #E2E8F0",
        padding: "18px 22px", marginBottom: 18, boxShadow: "0 1px 3px rgba(0,0,0,0.02)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img
              src={getProduct3DIcon(product._id || productId)}
              alt={product.name}
              style={{
                width: 44,
                height: 44,
                objectFit: "contain",
                borderRadius: 10,
                filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.12))",
                flexShrink: 0
              }}
            />
            <div>
              <span style={{
                fontSize: 10.5, fontWeight: 700, background: "#EFF6FF", color: "#1D4ED8",
                padding: "2px 8px", borderRadius: 4, textTransform: "uppercase"
              }}>
                {product.category}
              </span>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: "#0F172A", margin: "4px 0 2px 0" }}>
                {product.name}
              </h1>
              <p style={{ color: "#64748B", fontSize: 13.5, margin: 0 }}>
                {product.tagline}
              </p>
            </div>
          </div>
        </div>

        {/* ── Clean Tab Navigation with 3D Icons ── */}
        <div style={{ display: "flex", gap: 8, marginTop: 16, borderTop: "1px solid #F1F5F9", paddingTop: 14 }}>
          <button
            onClick={() => setActiveTab("TEMPLATES")}
            style={{
              padding: "7px 16px", borderRadius: 8, fontSize: 13, fontWeight: 700,
              border: "1px solid", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8,
              background: activeTab === "TEMPLATES" ? "#0F172A" : "#F8FAFC",
              color: activeTab === "TEMPLATES" ? "#FFFFFF" : "#475569",
              borderColor: activeTab === "TEMPLATES" ? "#0F172A" : "#E2E8F0",
              transition: "all 0.12s"
            }}
          >
            <img
              src="/product/9.png"
              alt="Templates"
              style={{ width: 18, height: 18, objectFit: "contain" }}
            />
            Message Templates
          </button>

          <button
            onClick={() => setActiveTab("CONVERSATIONS")}
            style={{
              padding: "7px 16px", borderRadius: 8, fontSize: 13, fontWeight: 700,
              border: "1px solid", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8,
              background: activeTab === "CONVERSATIONS" ? "#0F172A" : "#F8FAFC",
              color: activeTab === "CONVERSATIONS" ? "#FFFFFF" : "#475569",
              borderColor: activeTab === "CONVERSATIONS" ? "#0F172A" : "#E2E8F0",
              transition: "all 0.12s"
            }}
          >
            <img
              src="/product/8.png"
              alt="Conversations"
              style={{ width: 18, height: 18, objectFit: "contain" }}
            />
            How to Build Conversations
          </button>

          {product.battlecards && product.battlecards.length > 0 && (
            <button
              onClick={() => setActiveTab("OBJECTIONS")}
              style={{
                padding: "7px 16px", borderRadius: 8, fontSize: 13, fontWeight: 700,
                border: "1px solid", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8,
                background: activeTab === "OBJECTIONS" ? "#0F172A" : "#F8FAFC",
                color: activeTab === "OBJECTIONS" ? "#FFFFFF" : "#475569",
                borderColor: activeTab === "OBJECTIONS" ? "#0F172A" : "#E2E8F0",
                transition: "all 0.12s"
              }}
            >
              <img
                src="/product/10.png"
                alt="Objections"
                style={{ width: 18, height: 18, objectFit: "contain" }}
              />
              Common Objections ({product.battlecards.length})
            </button>
          )}
        </div>
      </div>

      {/* ═══════════════ TAB 1: MESSAGE TEMPLATES (CLICK TO OPEN) ═══════════════ */}
      {activeTab === "TEMPLATES" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
            <span style={{ fontSize: 12.5, color: "#64748B" }}>
              Click on any template below to open and view the full script:
            </span>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={() => setOpenTemplates(playbook.templates.map((_, i) => i))}
                style={{
                  background: "transparent", border: "1px solid #CBD5E1", borderRadius: 6,
                  padding: "3px 8px", fontSize: 11, fontWeight: 600, color: "#475569", cursor: "pointer"
                }}
              >
                Expand All
              </button>
              <button
                onClick={() => setOpenTemplates([])}
                style={{
                  background: "transparent", border: "1px solid #CBD5E1", borderRadius: 6,
                  padding: "3px 8px", fontSize: 11, fontWeight: 600, color: "#475569", cursor: "pointer"
                }}
              >
                Collapse All
              </button>
            </div>
          </div>

          {playbook.templates.map((tmpl, idx) => {
            const isOpen = openTemplates.includes(idx);
            return (
              <div
                key={idx}
                style={{
                  background: "#FFFFFF",
                  borderRadius: 10,
                  border: isOpen ? "1.5px solid #2563EB" : "1px solid #E2E8F0",
                  boxShadow: isOpen ? "0 4px 12px rgba(37, 99, 235, 0.08)" : "0 1px 2px rgba(0,0,0,0.02)",
                  transition: "all 0.15s ease",
                  overflow: "hidden"
                }}
              >
                {/* Clickable Header Bar */}
                <div
                  onClick={() => toggleTemplate(idx)}
                  style={{
                    padding: "13px 18px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: "pointer",
                    background: isOpen ? "#F8FAFC" : "#FFFFFF",
                    userSelect: "none"
                  }}
                  onMouseEnter={(e) => {
                    if (!isOpen) e.currentTarget.style.background = "#F8FAFC";
                  }}
                  onMouseLeave={(e) => {
                    if (!isOpen) e.currentTarget.style.background = "#FFFFFF";
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0, paddingRight: 12 }}>
                    <img
                      src={getTemplate3DIcon(tmpl.channelBadge, tmpl.title)}
                      alt=""
                      style={{
                        width: 22,
                        height: 22,
                        objectFit: "contain",
                        flexShrink: 0,
                        filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.08))"
                      }}
                    />
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A", whiteSpace: "nowrap" }}>
                      {tmpl.title}
                    </span>
                    {!isOpen && (
                      <span style={{
                        fontSize: 12, color: "#94A3B8", overflow: "hidden", textOverflow: "ellipsis",
                        whiteSpace: "nowrap", marginLeft: 6
                      }}>
                        &ldquo;{tmpl.content.replace(/\n/g, " ").slice(0, 65)}...&rdquo;
                      </span>
                    )}
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(tmpl.subject ? `Subject: ${tmpl.subject}\n\n${tmpl.content}` : tmpl.content, idx);
                      }}
                      style={{
                        background: copiedIndex === idx ? "#ECFDF5" : "#0F172A",
                        color: copiedIndex === idx ? "#059669" : "#FFFFFF",
                        border: "none", borderRadius: 6, padding: "5px 12px",
                        fontSize: 12, fontWeight: 700, cursor: "pointer",
                        display: "inline-flex", alignItems: "center", gap: 4
                      }}
                    >
                      <span>{copiedIndex === idx ? "✓" : ""}</span>
                      {copiedIndex === idx ? "Copied!" : "Copy"}
                    </button>

                    <span style={{
                      fontSize: 12, fontWeight: 600, color: isOpen ? "#2563EB" : "#64748B",
                      padding: "4px 8px", borderRadius: 6, background: isOpen ? "#EFF6FF" : "#F1F5F9"
                    }}>
                      {isOpen ? "Close ▴" : "Open ▾"}
                    </span>
                  </div>
                </div>

                {/* Expanded Content View (Visible only when clicked) */}
                {isOpen && (
                  <div style={{ padding: "14px 18px 18px 18px", borderTop: "1px solid #E2E8F0" }}>
                    {tmpl.subject && (
                      <div style={{
                        fontSize: 12.5, color: "#1E293B", fontWeight: 600,
                        marginBottom: 10, background: "#F1F5F9", padding: "6px 12px", borderRadius: 6
                      }}>
                        <span style={{ color: "#64748B", fontWeight: 500 }}>Subject: </span>
                        {tmpl.subject}
                      </div>
                    )}

                    <div style={{
                      background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: 8,
                      padding: "14px 16px", fontSize: 13, color: "#334155", lineHeight: 1.6,
                      whiteSpace: "pre-line"
                    }}>
                      {tmpl.content}
                    </div>

                    <div style={{
                      marginTop: 10, display: "flex", justifyContent: "space-between",
                      alignItems: "center", flexWrap: "wrap", gap: 8
                    }}>
                      <div style={{ fontSize: 11.5, color: "#64748B", display: "flex", alignItems: "center", gap: 5 }}>
                        <span style={{ color: "#2563EB", fontWeight: 700 }}>Tip:</span>
                        <span>{tmpl.tip}</span>
                      </div>

                      <button
                        onClick={() => handleCopy(tmpl.subject ? `Subject: ${tmpl.subject}\n\n${tmpl.content}` : tmpl.content, idx)}
                        style={{
                          background: copiedIndex === idx ? "#ECFDF5" : "#0F172A",
                          color: copiedIndex === idx ? "#059669" : "#FFFFFF",
                          border: "none", borderRadius: 6, padding: "6px 16px",
                          fontSize: 12, fontWeight: 700, cursor: "pointer",
                          display: "inline-flex", alignItems: "center", gap: 5
                        }}
                      >
                        <span>{copiedIndex === idx ? "✓" : ""}</span>
                        {copiedIndex === idx ? "Copied to Clipboard!" : "Copy Full Text"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ═══════════════ TAB 2: HOW TO BUILD CONVERSATIONS (CLICK TO OPEN) ═══════════════ */}
      {activeTab === "CONVERSATIONS" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
            <div style={{
              background: "#EFF6FF", border: "1px solid #BFDBFE", borderRadius: 8,
              padding: "8px 12px", color: "#1E40AF", fontSize: 12.5, flex: 1, marginRight: 10
            }}>
              <strong>The Rule:</strong> Never pitch cold immediately after connection acceptance. Click any step below to view the exact script:
            </div>
            <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
              <button
                onClick={() => setOpenSteps(playbook.conversationSteps.map((_, i) => i))}
                style={{
                  background: "transparent", border: "1px solid #CBD5E1", borderRadius: 6,
                  padding: "3px 8px", fontSize: 11, fontWeight: 600, color: "#475569", cursor: "pointer"
                }}
              >
                Expand All
              </button>
              <button
                onClick={() => setOpenSteps([])}
                style={{
                  background: "transparent", border: "1px solid #CBD5E1", borderRadius: 6,
                  padding: "3px 8px", fontSize: 11, fontWeight: 600, color: "#475569", cursor: "pointer"
                }}
              >
                Collapse All
              </button>
            </div>
          </div>

          {playbook.conversationSteps.map((step, idx) => {
            const isOpen = openSteps.includes(idx);
            return (
              <div
                key={idx}
                style={{
                  background: "#FFFFFF", borderRadius: 10,
                  border: isOpen ? "1.5px solid #2563EB" : "1px solid #E2E8F0",
                  boxShadow: isOpen ? "0 4px 12px rgba(37, 99, 235, 0.08)" : "0 1px 2px rgba(0,0,0,0.02)",
                  transition: "all 0.15s ease",
                  overflow: "hidden"
                }}
              >
                <div
                  onClick={() => toggleStep(idx)}
                  style={{
                    padding: "13px 18px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: "pointer",
                    background: isOpen ? "#F8FAFC" : "#FFFFFF",
                    userSelect: "none"
                  }}
                  onMouseEnter={(e) => {
                    if (!isOpen) e.currentTarget.style.background = "#F8FAFC";
                  }}
                  onMouseLeave={(e) => {
                    if (!isOpen) e.currentTarget.style.background = "#FFFFFF";
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0, paddingRight: 12 }}>
                    <img
                      src={idx === 0 ? "/product/6.png" : idx === 1 ? "/product/7.png" : idx === 2 ? "/product/5.png" : "/product/8.png"}
                      alt=""
                      style={{
                        width: 22,
                        height: 22,
                        objectFit: "contain",
                        flexShrink: 0,
                        filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.08))"
                      }}
                    />
                    <span style={{
                      width: 20, height: 20, borderRadius: "50%", background: "#0F172A",
                      color: "#FFFFFF", fontSize: 10.5, fontWeight: 800,
                      display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                    }}>
                      {idx + 1}
                    </span>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A", whiteSpace: "nowrap" }}>
                      {step.title}
                    </span>
                    {!isOpen && (
                      <span style={{
                        fontSize: 12, color: "#94A3B8", overflow: "hidden", textOverflow: "ellipsis",
                        whiteSpace: "nowrap", marginLeft: 6
                      }}>
                        &ldquo;{step.script.slice(0, 60)}...&rdquo;
                      </span>
                    )}
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(step.script, 100 + idx);
                      }}
                      style={{
                        background: copiedIndex === 100 + idx ? "#ECFDF5" : "#F1F5F9",
                        color: copiedIndex === 100 + idx ? "#059669" : "#1E293B",
                        border: "1px solid #CBD5E1", borderRadius: 6, padding: "5px 12px",
                        fontSize: 11.5, fontWeight: 600, cursor: "pointer"
                      }}
                    >
                      {copiedIndex === 100 + idx ? "Copied! ✓" : "Copy"}
                    </button>

                    <span style={{
                      fontSize: 12, fontWeight: 600, color: isOpen ? "#2563EB" : "#64748B",
                      padding: "4px 8px", borderRadius: 6, background: isOpen ? "#EFF6FF" : "#F1F5F9"
                    }}>
                      {isOpen ? "Close ▴" : "Open ▾"}
                    </span>
                  </div>
                </div>

                {isOpen && (
                  <div style={{ padding: "14px 18px 18px 18px", borderTop: "1px solid #E2E8F0" }}>
                    <div style={{ fontSize: 12, color: "#64748B", marginBottom: 8 }}>
                      <strong>When to send:</strong> {step.whenToSend}
                    </div>

                    <div style={{
                      background: "#F8FAFC", borderLeft: "3px solid #2563EB", borderRadius: 6,
                      padding: "12px 14px", fontSize: 13, color: "#1E293B", fontStyle: "italic", lineHeight: 1.5
                    }}>
                      &ldquo;{step.script}&rdquo;
                    </div>

                    <div style={{ fontSize: 11.5, color: "#059669", marginTop: 8, fontWeight: 600 }}>
                      Key Insight: {step.tip}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ═══════════════ TAB 3: COMMON OBJECTIONS (CLICK TO OPEN) ═══════════════ */}
      {activeTab === "OBJECTIONS" && product.battlecards && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
            <span style={{ fontSize: 12.5, color: "#64748B" }}>
              Click any objection below to view the exact rebuttal script:
            </span>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={() => setOpenObjections(product.battlecards.map((_, i) => i))}
                style={{
                  background: "transparent", border: "1px solid #CBD5E1", borderRadius: 6,
                  padding: "3px 8px", fontSize: 11, fontWeight: 600, color: "#475569", cursor: "pointer"
                }}
              >
                Expand All
              </button>
              <button
                onClick={() => setOpenObjections([])}
                style={{
                  background: "transparent", border: "1px solid #CBD5E1", borderRadius: 6,
                  padding: "3px 8px", fontSize: 11, fontWeight: 600, color: "#475569", cursor: "pointer"
                }}
              >
                Collapse All
              </button>
            </div>
          </div>

          {product.battlecards.map((bc, idx) => {
            const isOpen = openObjections.includes(idx);
            return (
              <div
                key={idx}
                style={{
                  background: "#FFFFFF", borderRadius: 10,
                  border: isOpen ? "1.5px solid #10B981" : "1px solid #E2E8F0",
                  boxShadow: isOpen ? "0 4px 12px rgba(16, 185, 129, 0.08)" : "0 1px 2px rgba(0,0,0,0.02)",
                  transition: "all 0.15s ease",
                  overflow: "hidden"
                }}
              >
                <div
                  onClick={() => toggleObjection(idx)}
                  style={{
                    padding: "13px 18px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: "pointer",
                    background: isOpen ? "#F8FAFC" : "#FFFFFF",
                    userSelect: "none"
                  }}
                  onMouseEnter={(e) => {
                    if (!isOpen) e.currentTarget.style.background = "#F8FAFC";
                  }}
                  onMouseLeave={(e) => {
                    if (!isOpen) e.currentTarget.style.background = "#FFFFFF";
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0, paddingRight: 12 }}>
                    <img
                      src="/product/10.png"
                      alt=""
                      style={{
                        width: 22,
                        height: 22,
                        objectFit: "contain",
                        flexShrink: 0,
                        filter: "drop-shadow(0 2px 4px rgba(239,68,68,0.15))"
                      }}
                    />
                    <span style={{
                      fontSize: 10.5, fontWeight: 700, background: "#FEF2F2", color: "#991B1B",
                      padding: "2px 6px", borderRadius: 4, whiteSpace: "nowrap"
                    }}>
                      When they say:
                    </span>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A", whiteSpace: "nowrap" }}>
                      &ldquo;{bc.objection}&rdquo;
                    </span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(bc.rebuttal, 200 + idx);
                      }}
                      style={{
                        background: copiedIndex === 200 + idx ? "#ECFDF5" : "#F1F5F9",
                        color: copiedIndex === 200 + idx ? "#059669" : "#1E293B",
                        border: "1px solid #CBD5E1", borderRadius: 6, padding: "4px 10px",
                        fontSize: 11.5, fontWeight: 600, cursor: "pointer"
                      }}
                    >
                      {copiedIndex === 200 + idx ? "Copied! ✓" : "Copy"}
                    </button>

                    <span style={{
                      fontSize: 12, fontWeight: 600, color: isOpen ? "#059669" : "#64748B",
                      padding: "4px 8px", borderRadius: 6, background: isOpen ? "#ECFDF5" : "#F1F5F9"
                    }}>
                      {isOpen ? "Close ▴" : "Open ▾"}
                    </span>
                  </div>
                </div>

                {isOpen && (
                  <div style={{ padding: "14px 18px 18px 18px", borderTop: "1px solid #E2E8F0" }}>
                    <div style={{
                      background: "#F8FAFC", borderLeft: "3px solid #10B981", borderRadius: 6,
                      padding: "12px 14px", fontSize: 13, color: "#334155", lineHeight: 1.55
                    }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#059669", textTransform: "uppercase", marginBottom: 4 }}>
                        Say this word-for-word:
                      </div>
                      {bc.rebuttal}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Slide Deck Modal ── */}
      {deckOpen && product.pitchDeckSlides && product.pitchDeckSlides.length > 0 && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 1000,
          background: "rgba(15, 23, 42, 0.95)", backdropFilter: "blur(8px)",
          display: "flex", flexDirection: "column", padding: "24px 32px"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#FFFFFF", marginBottom: 16 }}>
            <div>
              <span style={{ color: "#38BDF8", fontSize: 12, fontWeight: 700, textTransform: "uppercase" }}>
                Pitch Deck • {product.name}
              </span>
              <h2 style={{ fontSize: 18, margin: "2px 0 0 0" }}>
                Slide {currentSlideIndex + 1} of {product.pitchDeckSlides.length}
              </h2>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button
                disabled={currentSlideIndex === 0}
                onClick={() => setCurrentSlideIndex((prev) => Math.max(0, prev - 1))}
                style={{
                  background: "rgba(255,255,255,0.15)", color: "#FFFFFF", border: "none",
                  borderRadius: 6, padding: "6px 12px", cursor: currentSlideIndex === 0 ? "not-allowed" : "pointer",
                  fontSize: 13
                }}
              >
                ← Prev
              </button>
              <button
                disabled={currentSlideIndex === product.pitchDeckSlides.length - 1}
                onClick={() => setCurrentSlideIndex((prev) => Math.min(product.pitchDeckSlides.length - 1, prev + 1))}
                style={{
                  background: "#2563EB", color: "#FFFFFF", border: "none",
                  borderRadius: 6, padding: "6px 14px", cursor: currentSlideIndex === product.pitchDeckSlides.length - 1 ? "not-allowed" : "pointer",
                  fontSize: 13, fontWeight: 600
                }}
              >
                Next →
              </button>
              <button
                onClick={() => setDeckOpen(false)}
                style={{
                  background: "transparent", color: "#94A3B8", border: "none",
                  fontSize: 20, cursor: "pointer", marginLeft: 12
                }}
              >
                ✕
              </button>
            </div>
          </div>

          {(() => {
            const currentSlide = product.pitchDeckSlides[currentSlideIndex];
            return (
              <div style={{
                flex: 1, background: "#1E293B", borderRadius: 16, border: "1px solid #334155",
                padding: "40px 50px", display: "flex", flexDirection: "column",
                justifyContent: "space-between", color: "#FFFFFF", maxWidth: 900, margin: "0 auto", width: "100%"
              }}>
                <div>
                  <h1 style={{ fontSize: 28, fontWeight: 800, margin: "0 0 8px 0" }}>
                    {currentSlide.title}
                  </h1>
                  <p style={{ fontSize: 16, color: "#94A3B8", margin: "0 0 24px 0", lineHeight: 1.5 }}>
                    {currentSlide.subtitle}
                  </p>

                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {currentSlide.bullets.map((b, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 16 }}>
                        <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#38BDF8" }} />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {currentSlide.statHighlight && (
                  <div style={{
                    background: "rgba(56, 189, 248, 0.1)", border: "1px solid rgba(56, 189, 248, 0.3)",
                    borderRadius: 12, padding: "14px 20px", display: "flex", alignItems: "center",
                    justifyContent: "space-between"
                  }}>
                    <span style={{ fontSize: 13, color: "#38BDF8", fontWeight: 700, textTransform: "uppercase" }}>
                      Key Result
                    </span>
                    <span style={{ fontSize: 20, fontWeight: 800, color: "#FFFFFF" }}>
                      {currentSlide.statHighlight}
                    </span>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
