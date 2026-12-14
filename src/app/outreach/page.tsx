"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Icon } from "@/components/SvgIcons";
import "./outreach3d.css";

interface CrmLead {
  _id: string;
  companyName: string;
  domain: string;
  industry: string;
  contactName: string;
  contactTitle?: string;
  contactEmail?: string;
  status: string;
  assignedIntern?: string;
  recommendedAngle?: string;
  suggestedEmail?: string;
}

interface OutreachLog {
  _id: string;
  leadId?: string;
  companyName: string;
  contactName: string;
  to: string;
  subject: string;
  body: string;
  channel: "SMTP" | "GMAIL_COMPOSE" | "LOGGED";
  status: "SENT" | "QUEUED_GMAIL" | "FAILED";
  sentBy: string;
  error?: string;
  sentAt: string;
}

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function parseSuggestedEmail(lead: CrmLead): { subject: string; body: string } {
  const firstName = (lead.contactName || "there").split(" ")[0];
  const raw = lead.suggestedEmail || "";
  if (raw.toLowerCase().startsWith("subject:")) {
    const lines = raw.split(/\r?\n/);
    const subject = lines[0].replace(/^subject:\s*/i, "").trim();
    const body = lines.slice(1).join("\n").trim();
    if (subject && body) return { subject, body };
  }
  return {
    subject: `${lead.companyName} — AI Automation Opportunity`,
    body: `Hi ${firstName},\n\nI researched ${lead.companyName} and noticed your focus in ${lead.industry}. ${
      lead.recommendedAngle || "We help teams automate repetitive outreach and operations workflows."
    }\n\nWould you be open to a quick 15-minute discovery call this week?\n\nBest regards,\nSales Outreach Team`,
  };
}

function getInitials(name: string): string {
  return (name || "P")
    .replace(/^(Dr\.?|Mr\.?|Ms\.?)\s+/i, "")
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function SparklineGraphic({ color, path }: { color: string; path: string }) {
  return (
    <svg className="kpi-spark-line" viewBox="0 0 180 32" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`sg-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.32" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${path} L180,32 L0,32 Z`} fill={`url(#sg-${color.replace("#", "")})`} />
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Tilt3DCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 14;
    const rx = (0.5 - py) * 14;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`tilt-3d-card ${className}`}
      style={{
        transform: tilt.active
          ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`
          : "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
        backgroundImage: tilt.active
          ? `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28), transparent 55%)`
          : undefined,
      }}
    >
      {children}
    </div>
  );
}

const STAGE_ORDER = [
  { key: "RESEARCHED", label: "Researched", color: "#6c7bff" },
  { key: "OUTREACH_SENT", label: "Outreach", color: "#ff6f9f" },
  { key: "MEETING_BOOKED", label: "Booked", color: "#10b981" },
  { key: "DEMO_HELD", label: "Demo", color: "#8b5cf6" },
  { key: "QUALIFIED", label: "Qualified", color: "#0ea5e9" },
  { key: "CLOSED_WON", label: "Won", color: "#22c55e" },
];

export default function OutreachPage() {
  const isClient = useIsClient();
  const [leads, setLeads] = useState<CrmLead[]>([]);
  const [logs, setLogs] = useState<OutreachLog[]>([]);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [smtpUser, setSmtpUser] = useState<string | null>(null);
  const [excelPath, setExcelPath] = useState("data/crm_outreach_data.xlsx");
  const [excelExists, setExcelExists] = useState(false);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedLeadId, setSelectedLeadId] = useState<string>("");
  const [selectedBulkIds, setSelectedBulkIds] = useState<string[]>([]);
  const [composerTab, setComposerTab] = useState<"compose" | "preview">("compose");

  const [to, setTo] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const [sending, setSending] = useState(false);
  const [savingExcel, setSavingExcel] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const applySnapshot = (
    leadsJson: { success?: boolean; data?: CrmLead[] },
    outreachJson: {
      success?: boolean;
      logs?: OutreachLog[];
      smtpConfigured?: boolean;
      smtpUser?: string | null;
      excelFileExists?: boolean;
      excelRelativePath?: string;
    },
    autoSelectFirst = false
  ) => {
    if (leadsJson.success && Array.isArray(leadsJson.data)) {
      setLeads(leadsJson.data);
      if (autoSelectFirst && leadsJson.data.length > 0) {
        const firstLead =
          leadsJson.data.find((l) => Boolean(l.contactEmail && l.contactEmail.trim())) ||
          leadsJson.data[0];
        const parsed = parseSuggestedEmail(firstLead);
        setSelectedLeadId(firstLead._id);
        setCompanyName(firstLead.companyName);
        setContactName(firstLead.contactName);
        setTo(firstLead.contactEmail || (firstLead.domain ? `contact@${firstLead.domain}` : ""));
        setSubject(parsed.subject);
        setBody(parsed.body);
      }
    }
    if (outreachJson.success) {
      setLogs(outreachJson.logs || []);
      setSmtpConfigured(Boolean(outreachJson.smtpConfigured));
      setSmtpUser(outreachJson.smtpUser || null);
      setExcelExists(Boolean(outreachJson.excelFileExists));
      if (outreachJson.excelRelativePath) {
        setExcelPath(outreachJson.excelRelativePath);
      }
    }
  };

  const fetchAll = async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const [leadsRes, outreachRes] = await Promise.all([
        fetch("/api/clients"),
        fetch("/api/outreach"),
      ]);
      const [leadsJson, outreachJson] = await Promise.all([
        leadsRes.json(),
        outreachRes.json(),
      ]);
      applySnapshot(leadsJson, outreachJson, false);
    } catch {
      setErrorMsg("Failed to load CRM outreach data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetch("/api/clients"), fetch("/api/outreach")])
      .then(([leadsRes, outreachRes]) =>
        Promise.all([leadsRes.json(), outreachRes.json()])
      )
      .then(([leadsJson, outreachJson]) => {
        if (!cancelled) applySnapshot(leadsJson, outreachJson, true);
      })
      .catch(() => {
        if (!cancelled) setErrorMsg("Failed to load CRM outreach data.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (!q) return true;
      return (
        l.companyName.toLowerCase().includes(q) ||
        l.contactName.toLowerCase().includes(q) ||
        (l.contactEmail || "").toLowerCase().includes(q) ||
        l.industry.toLowerCase().includes(q)
      );
    });
  }, [leads, search]);

  const leadsWithEmail = useMemo(
    () => leads.filter((l) => Boolean(l.contactEmail && l.contactEmail.trim())),
    [leads]
  );

  const stageChartData = useMemo(
    () =>
      STAGE_ORDER.map((s) => ({
        stage: s.label,
        count: leads.filter((l) => l.status === s.key).length,
        color: s.color,
      })),
    [leads]
  );

  const channelChartData = useMemo(() => {
    const smtpCount = logs.filter((l) => l.channel === "SMTP").length;
    const gmailCount = logs.filter((l) => l.channel === "GMAIL_COMPOSE").length;
    const loggedCount = logs.filter((l) => l.channel === "LOGGED").length;

    if (smtpCount + gmailCount + loggedCount === 0) {
      return [
        { name: "SMTP Ready", value: smtpConfigured ? 1 : 0, color: "#6c7bff" },
        { name: "Gmail Compose", value: 1, color: "#ff6f9f" },
        { name: "Excel Logged", value: 1, color: "#10b981" },
      ].filter((d) => d.value > 0);
    }

    return [
      { name: "SMTP", value: smtpCount, color: "#6c7bff" },
      { name: "Gmail Compose", value: gmailCount, color: "#ff6f9f" },
      { name: "Logged", value: loggedCount, color: "#10b981" },
    ].filter((d) => d.value > 0);
  }, [logs, smtpConfigured]);

  const selectLeadForCompose = (lead: CrmLead) => {
    setSelectedLeadId(lead._id);
    setCompanyName(lead.companyName);
    setContactName(lead.contactName);
    setTo(lead.contactEmail || (lead.domain ? `contact@${lead.domain}` : ""));
    const parsed = parseSuggestedEmail(lead);
    setSubject(parsed.subject);
    setBody(parsed.body);
    setErrorMsg(null);
  };

  const applyTemplate = (preset: "intro" | "followup" | "demo") => {
    const first = (contactName || "there").split(" ")[0];
    const co = companyName || "your team";
    if (preset === "intro") {
      setSubject(`${co} — Quick question on scaling outreach`);
      setBody(
        `Hi ${first},\n\nI came across ${co} and wanted to share how B2B teams are automating lead research and personalized email outreach.\n\nWould you be open to a brief 15-minute chat this week?\n\nBest regards,\nSales Outreach Team`
      );
    } else if (preset === "followup") {
      setSubject(`Following up: ${co}`);
      setBody(
        `Hi ${first},\n\nWanted to quickly follow up on my earlier note regarding ${co}. Happy to share a 2-minute overview tailored to your workflow if helpful.\n\nBest,\nSales Outreach Team`
      );
    } else {
      setSubject(`15-min Demo for ${co}?`);
      setBody(
        `Hi ${first},\n\nWould you have 15 minutes this Thursday to walk through a quick live demo for ${co}?\n\nLet me know what time works best and I will send over a calendar invite.\n\nBest regards,\nSales Outreach Team`
      );
    }
  };

  const toggleBulkId = (lead: CrmLead) => {
    setSelectedBulkIds((prev) => {
      const exists = prev.includes(lead._id);
      if (!exists && !to.trim() && !subject.trim()) {
        selectLeadForCompose(lead);
      }
      return exists ? prev.filter((item) => item !== lead._id) : [...prev, lead._id];
    });
  };

  const handleSelectAllFiltered = () => {
    const validIds = filteredLeads
      .filter((l) => Boolean(l.contactEmail && l.contactEmail.trim()))
      .map((l) => l._id);
    if (validIds.length === 0) return;
    const allSelected = validIds.every((id) => selectedBulkIds.includes(id));
    setSelectedBulkIds(allSelected ? [] : validIds);
  };

  const handleSend = async (mode: "smtp" | "gmail_compose" | "log") => {
    setErrorMsg(null);
    if ((!to.trim() || !subject.trim() || !body.trim()) && selectedBulkIds.length > 0 && mode !== "gmail_compose") {
      await handleBulkSend(mode);
      return;
    }
    if (!to.trim() || !subject.trim() || !body.trim()) {
      setErrorMsg("Select a CRM prospect on the left or enter Recipient Email, Subject, and Message Body.");
      return;
    }

    if (mode === "gmail_compose") {
      const gmailUrl = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(
        to.trim()
      )}&su=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(body)}`;
      window.open(gmailUrl, "_blank", "noopener,noreferrer");
    }

    setSending(true);
    try {
      const res = await fetch("/api/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          leadId: selectedLeadId || undefined,
          companyName: companyName || "Prospect",
          contactName,
          to: to.trim(),
          subject: subject.trim(),
          body,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Failed to process email outreach.");
      } else {
        showToast(data.message || "Outreach recorded and saved to Excel.");
        await fetchAll(false);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Network error.");
    } finally {
      setSending(false);
    }
  };

  const handleBulkSend = async (mode: "smtp" | "log") => {
    setErrorMsg(null);
    const chosen = leads.filter((l) => selectedBulkIds.includes(l._id));
    const recipients = chosen
      .map((lead) => {
        const email = lead.contactEmail?.trim();
        if (!email) return null;
        const parsed = parseSuggestedEmail(lead);
        return {
          leadId: lead._id,
          companyName: lead.companyName,
          contactName: lead.contactName,
          to: email,
          subject: parsed.subject,
          body: parsed.body,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    if (recipients.length === 0) {
      setErrorMsg("Select at least one CRM lead with a valid Contact Email for bulk outreach.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, recipients }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Bulk outreach failed.");
      } else {
        setSelectedBulkIds([]);
        showToast(data.message);
        await fetchAll(false);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Network error during bulk outreach.");
    } finally {
      setSending(false);
    }
  };

  const handleSaveToExcel = async () => {
    setSavingExcel(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/export/excel", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Failed to save Excel file.");
      } else {
        setExcelExists(true);
        showToast(data.message);
      }
    } catch {
      setErrorMsg("Network error while saving Excel file.");
    } finally {
      setSavingExcel(false);
    }
  };

  const handleDownloadExcel = () => {
    window.location.href = "/api/export/excel";
    showToast("Downloading crm_outreach_data.xlsx...");
  };

  const wordCount = useMemo(() => {
    const trimmed = body.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [body]);

  const outreachContactedPct = leads.length
    ? Math.round(
        (leads.filter((l) => l.status !== "RESEARCHED").length / leads.length) * 100
      )
    : 0;

  return (
    <section className="page outreach-3d">
      {/* 2026 Neo-Spatial Hero Banner with Isometric 3D Card Graphic */}
      <div className="outreach-3d-hero reveal" style={{ "--d": 60 } as React.CSSProperties}>
        <div
          className="outreach-3d-orb"
          style={{ width: 240, height: 240, top: -100, right: -40, background: "var(--c1)" }}
        />
        <div
          className="outreach-3d-orb"
          style={{ width: 190, height: 190, bottom: -90, left: "22%", background: "var(--c2)" }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "18px",
          }}
        >
          <div style={{ flex: "1 1 360px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px", flexWrap: "wrap" }}>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  padding: "4px 11px",
                  borderRadius: "999px",
                  background: "linear-gradient(135deg, var(--c1), var(--c2))",
                  color: "#fff",
                  boxShadow: "0 6px 14px -4px rgba(108, 123, 255, 0.55)",
                }}
              >
                Neo-Spatial 3D Studio
              </span>
              <span className="badge">{outreachContactedPct}% Pipeline Active</span>
              <span className="badge">{logs.length} Outreach Logged</span>
            </div>
            <h1 className="ptitle" style={{ margin: 0 }}>
              Email Outreach &amp; Excel Sync
            </h1>
            <p className="psub" style={{ marginTop: "6px" }}>
              Visual pipeline analytics, Gmail-ready outreach composer, and automatic multi-sheet `.xlsx` persistence.
            </p>
          </div>

          {/* Floating 3D Isometric Sync Graphic */}
          <div className="hero-iso-graphic" aria-hidden="true">
            <div className="hero-iso-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span
                  style={{
                    fontSize: "10px",
                    fontWeight: 700,
                    padding: "2px 7px",
                    borderRadius: "999px",
                    background: "linear-gradient(135deg, var(--c1), var(--c2))",
                    color: "#fff",
                  }}
                >
                  LIVE SYNC
                </span>
                <span style={{ fontSize: "10px", fontWeight: 700, color: "#10b981" }}>.XLSX + GMAIL</span>
              </div>
              <svg viewBox="0 0 170 42" style={{ width: "100%", height: "42px" }}>
                <circle cx="20" cy="21" r="12" fill="rgba(108,123,255,0.18)" stroke="var(--c1)" strokeWidth="1.5" />
                <path d="M14 18l6 4 6-4v7H14z" fill="var(--c1)" />
                <line
                  x1="34"
                  y1="21"
                  x2="136"
                  y2="21"
                  stroke="var(--c2)"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  style={{ animation: "dashFlow 1.6s linear infinite" }}
                />
                <circle cx="85" cy="21" r="5" fill="var(--c2)" />
                <rect x="138" y="9" width="24" height="24" rx="7" fill="rgba(16,185,129,0.18)" stroke="#10b981" strokeWidth="1.5" />
                <path d="M145 17h10M145 21h10M145 25h7" stroke="#10b981" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <div style={{ fontSize: "10.5px", fontWeight: 600, color: "var(--muted)" }}>
                {leads.length} leads &bull; {logs.length} dispatches
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
            <button
              className="btn-3d-glass"
              type="button"
              onClick={handleSaveToExcel}
              disabled={savingExcel}
            >
              <Icon name="file" />
              {savingExcel ? "Syncing…" : "Save to Excel"}
            </button>
            <button
              className="btn-3d-emerald"
              type="button"
              onClick={handleDownloadExcel}
            >
              <Icon name="download" />
              Download .xlsx
            </button>
          </div>
        </div>
      </div>

      {/* Interactive 3D Tilt KPI Cards with Micro Sparklines */}
      <div className="outreach-3d-kpis">
        <Tilt3DCard>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div className="tilt-3d-depth-sm">
              <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--muted)" }}>
                Outreach Logged
              </div>
              <div style={{ fontSize: "30px", fontWeight: 700, letterSpacing: "-1px", margin: "5px 0 2px" }}>
                {logs.length}
              </div>
              <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                {logs.filter((l) => l.status === "SENT").length} delivered / sent
              </div>
            </div>
            <div className="tilt-3d-cube">
              <Icon name="mail" />
            </div>
          </div>
          <SparklineGraphic color="#6c7bff" path="M0,26 C35,24 55,14 90,17 C125,20 145,6 180,8" />
        </Tilt3DCard>

        <Tilt3DCard>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div className="tilt-3d-depth-sm">
              <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--muted)" }}>
                Leads Ready
              </div>
              <div style={{ fontSize: "30px", fontWeight: 700, letterSpacing: "-1px", margin: "5px 0 2px" }}>
                {leadsWithEmail.length}
              </div>
              <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                of {leads.length} CRM prospects
              </div>
            </div>
            <div className="tilt-3d-cube b">
              <Icon name="users" />
            </div>
          </div>
          <SparklineGraphic color="#3b82f6" path="M0,22 C35,16 65,24 100,13 C135,5 155,11 180,6" />
        </Tilt3DCard>

        <Tilt3DCard>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div className="tilt-3d-depth-sm">
              <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--muted)" }}>
                Email Channel
              </div>
              <div style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "-0.4px", margin: "8px 0 4px" }}>
                {smtpConfigured ? "SMTP Ready" : "Gmail / Log"}
              </div>
              <div style={{ fontSize: "12px", color: "var(--muted)", wordBreak: "break-word" }}>
                {smtpConfigured ? smtpUser : "Gmail compose & CRM log"}
              </div>
            </div>
            <div className="tilt-3d-cube g">
              <Icon name="bolt" />
            </div>
          </div>
          <SparklineGraphic color="#10b981" path="M0,25 C30,22 65,18 95,12 C130,6 155,14 180,5" />
        </Tilt3DCard>

        <Tilt3DCard>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div className="tilt-3d-depth-sm">
              <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--muted)" }}>
                Excel Workbook
              </div>
              <div style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "-0.4px", margin: "8px 0 4px" }}>
                {excelExists ? "Synced" : "Ready"}
              </div>
              <div style={{ fontSize: "11.5px", color: "var(--muted)" }}>
                {excelPath}
              </div>
            </div>
            <div className="tilt-3d-cube k">
              <Icon name="file" />
            </div>
          </div>
          <SparklineGraphic color="#ec4899" path="M0,20 C40,26 75,12 110,16 C145,20 160,8 180,7" />
        </Tilt3DCard>
      </div>

      {/* 2026 Bento Data Graphics View */}
      <div className="outreach-3d-graphics">
        {/* Graphic 1: CRM Pipeline Stage Distribution */}
        <div className="bento-3d-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", gap: "10px", flexWrap: "wrap" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>
                Pipeline Stage &amp; Outreach Graphics
              </h3>
              <div className="sub" style={{ fontSize: "12px" }}>
                Live distribution of prospects across conversion stages
              </div>
            </div>
            <span className="badge">{leads.length} Total Leads</span>
          </div>

          <div style={{ width: "100%", height: "210px" }}>
            {isClient ? (
              <ResponsiveContainer width="100%" height={210} minWidth={0}>
                <BarChart data={stageChartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                  <defs>
                    <linearGradient id="barGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6c7bff" stopOpacity={0.95} />
                      <stop offset="100%" stopColor="#ff6f9f" stopOpacity={0.7} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="stage"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--muted)", fontSize: 11.5, fontWeight: 600 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--muted)", fontSize: 11 }}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(108, 123, 255, 0.08)" }}
                    contentStyle={{
                      borderRadius: "14px",
                      border: "1px solid rgba(255,255,255,0.2)",
                      background: "rgba(20, 20, 36, 0.92)",
                      color: "#fff",
                      fontSize: "12px",
                      boxShadow: "0 12px 28px rgba(0,0,0,0.35)",
                    }}
                  />
                  <Bar dataKey="count" radius={[10, 10, 4, 4]} maxBarSize={42}>
                    {stageChartData.map((entry) => (
                      <Cell key={entry.stage} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        </div>

        {/* Graphic 2: Outreach Channel & Delivery Mix Donut */}
        <div className="bento-3d-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>Channel Telemetry</h3>
              <div className="sub" style={{ fontSize: "12px" }}>
                Outreach dispatch &amp; Excel sync mix
              </div>
            </div>
            <span className="badge">{logs.length ? "Live" : "Ready"}</span>
          </div>

          <div className="donut-center-wrap">
            {isClient ? (
              <ResponsiveContainer width="100%" height={210} minWidth={0}>
                <PieChart>
                  <Pie
                    data={channelChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={80}
                    paddingAngle={5}
                    strokeWidth={0}
                  >
                    {channelChartData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid rgba(255,255,255,0.2)",
                      background: "rgba(20, 20, 36, 0.92)",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : null}
            <div className="donut-center-label">
              <strong style={{ fontSize: "24px", letterSpacing: "-0.8px" }}>
                {logs.length || leadsWithEmail.length}
              </strong>
              <span style={{ fontSize: "11px", color: "var(--muted)", fontWeight: 600 }}>
                {logs.length ? "Dispatched" : "Ready Leads"}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap", marginTop: "4px" }}>
            {channelChartData.map((c) => (
              <span key={c.name} style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11.5px", fontWeight: 600 }}>
                <i style={{ width: 8, height: 8, borderRadius: "50%", background: c.color, display: "inline-block" }} />
                {c.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main 3D Split Workspace */}
      <div className="outreach-3d-grid">
        {/* Left: 3D Prospect Queue */}
        <div className="panel-3d" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700 }}>CRM Prospects</h3>
              <div className="sub" style={{ fontSize: "12.5px" }}>
                Select a prospect or check multiple for batch outreach
              </div>
            </div>
            <button
              type="button"
              className="btn-3d-glass"
              style={{ padding: "7px 11px", fontSize: "12px" }}
              onClick={handleSelectAllFiltered}
            >
              {selectedBulkIds.length > 0 ? "Clear" : "Select All"}
            </button>
          </div>

          <label className="field">
            <Icon name="search" />
            <input
              placeholder="Search company, contact, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          {selectedBulkIds.length > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "10px",
                flexWrap: "wrap",
                padding: "10px 12px",
                borderRadius: "16px",
                background: "rgba(108, 123, 255, 0.1)",
                border: "1px solid rgba(108, 123, 255, 0.25)",
              }}
            >
              <span style={{ fontSize: "12.5px", fontWeight: 700 }}>
                {selectedBulkIds.length} prospect(s) selected
              </span>
              <button
                type="button"
                className="btn-3d-primary"
                style={{ padding: "8px 13px", fontSize: "12.5px" }}
                disabled={sending}
                onClick={() => handleBulkSend(smtpConfigured ? "smtp" : "log")}
              >
                {smtpConfigured ? "Send Bulk SMTP" : "Log Bulk & Save Excel"}
              </button>
            </div>
          )}

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              maxHeight: "460px",
              overflowY: "auto",
              padding: "4px 2px",
            }}
          >
            {loading ? (
              <div className="sub">Loading CRM leads…</div>
            ) : filteredLeads.length === 0 ? (
              <div className="sub">No matching leads found.</div>
            ) : (
              filteredLeads.map((lead) => {
                const isSelected = selectedLeadId === lead._id;
                const isChecked = selectedBulkIds.includes(lead._id);
                return (
                  <div
                    key={lead._id}
                    className={`prospect-3d ${isSelected ? "active" : ""}`}
                    onClick={() => selectLeadForCompose(lead)}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => {
                        e.stopPropagation();
                        toggleBulkId(lead);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Select ${lead.companyName}`}
                      style={{ marginTop: "6px", accentColor: "var(--c1)" }}
                    />
                    <div
                      style={{
                        width: "34px",
                        height: "34px",
                        borderRadius: "11px",
                        flexShrink: 0,
                        display: "grid",
                        placeItems: "center",
                        fontSize: "11.5px",
                        fontWeight: 700,
                        color: "#fff",
                        background: isSelected
                          ? "linear-gradient(135deg, var(--c1), var(--c2))"
                          : "linear-gradient(135deg, #64748b, #475569)",
                        boxShadow: "0 6px 12px -4px rgba(0,0,0,0.25)",
                      }}
                    >
                      {getInitials(lead.contactName)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                        <strong style={{ fontSize: "13.5px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {lead.companyName}
                        </strong>
                        <span className="tagchip" style={{ fontSize: "10px", flexShrink: 0 }}>
                          {lead.status}
                        </span>
                      </div>
                      <div className="sub" style={{ fontSize: "12px", marginTop: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {lead.contactName}
                        {lead.contactEmail ? ` • ${lead.contactEmail}` : " • No email"}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: 3D Email Studio Window */}
        <div className="panel-3d">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              paddingBottom: "16px",
              marginBottom: "16px",
              borderBottom: "1px solid var(--line)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ display: "flex", gap: "6px" }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff5f57", display: "inline-block" }} />
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#febc2e", display: "inline-block" }} />
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#28c840", display: "inline-block" }} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700 }}>Email Outreach Studio</h3>
                <div className="sub" style={{ fontSize: "12px" }}>
                  {companyName ? `Drafting for ${companyName}` : "Pick a prospect or compose directly"}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
              <div className="seg-pill-3d">
                <button
                  type="button"
                  className={composerTab === "compose" ? "active" : ""}
                  onClick={() => setComposerTab("compose")}
                >
                  Compose
                </button>
                <button
                  type="button"
                  className={composerTab === "preview" ? "active" : ""}
                  onClick={() => setComposerTab("preview")}
                >
                  Live Preview
                </button>
              </div>
            </div>
          </div>

          {composerTab === "compose" ? (
            <>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
                <button
                  type="button"
                  className="btn-3d-glass"
                  style={{ padding: "7px 12px", fontSize: "12px" }}
                  onClick={() => applyTemplate("intro")}
                >
                  Cold Intro
                </button>
                <button
                  type="button"
                  className="btn-3d-glass"
                  style={{ padding: "7px 12px", fontSize: "12px" }}
                  onClick={() => applyTemplate("followup")}
                >
                  Follow-Up
                </button>
                <button
                  type="button"
                  className="btn-3d-glass"
                  style={{ padding: "7px 12px", fontSize: "12px" }}
                  onClick={() => applyTemplate("demo")}
                >
                  Demo Invite
                </button>
              </div>

              <div className="form-grid">
                <div>
                  <label>Company</label>
                  <input
                    className="inp-3d"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Logistics"
                  />
                </div>
                <div>
                  <label>Contact Name</label>
                  <input
                    className="inp-3d"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Jane Doe"
                  />
                </div>
                <div className="full">
                  <label>Recipient Email (To)</label>
                  <input
                    className="inp-3d"
                    type="email"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    placeholder="prospect@company.com"
                    required
                  />
                </div>
                <div className="full">
                  <label>Subject</label>
                  <input
                    className="inp-3d"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Quick question regarding automation..."
                    required
                  />
                </div>
                <div className="full">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                    <label style={{ margin: 0 }}>Message Body</label>
                    <span className="badge" style={{ fontSize: "11px" }}>
                      {wordCount} words • {body.length} chars
                    </span>
                  </div>
                  <textarea
                    className="inp-3d"
                    rows={7}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Write your personalized outreach email..."
                    style={{ resize: "vertical", fontFamily: "inherit", lineHeight: 1.5 }}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="gmail-preview-card" style={{ marginBottom: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", gap: "10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "12px",
                      display: "grid",
                      placeItems: "center",
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: "13px",
                      background: "linear-gradient(135deg, var(--c1), var(--c2))",
                    }}
                  >
                    S
                  </div>
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 700 }}>
                      {smtpUser || "engrhassan.khalid@gmail.com"}
                    </div>
                    <div style={{ fontSize: "11.5px", color: "var(--muted)" }}>
                      to {to || "prospect@company.com"}
                    </div>
                  </div>
                </div>
                <span className="status-pill-3d queued">
                  <i /> Preview
                </span>
              </div>

              <div style={{ fontSize: "16px", fontWeight: 700, marginBottom: "12px", paddingBottom: "10px", borderBottom: "1px solid var(--line)" }}>
                {subject || "(No subject)"}
              </div>
              <div style={{ whiteSpace: "pre-wrap", fontSize: "13.5px", lineHeight: 1.65 }}>
                {body || "Your message preview will appear here."}
              </div>
            </div>
          )}

          <div className="form-grid">
            {!smtpConfigured && (
              <div
                className="full"
                style={{
                  fontSize: "12.5px",
                  color: "var(--text)",
                  background: "rgba(108, 123, 255, 0.1)",
                  border: "1px solid rgba(108, 123, 255, 0.28)",
                  padding: "11px 14px",
                  borderRadius: "12px",
                  lineHeight: 1.5,
                }}
              >
                <strong>SMTP is not configured yet:</strong> To enable direct <em>Send via SMTP</em>, add{" "}
                <code>SMTP_USER</code> and a Gmail App Password as <code>SMTP_PASS</code> in{" "}
                <code>.env.local</code> (see <code>.env.local.example</code>) and restart the server.
                Meanwhile, use <strong>Open in Gmail &amp; Save to Excel</strong> right away.
              </div>
            )}

            {errorMsg && (
              <div
                className="full"
                style={{
                  fontSize: "12.5px",
                  color: "var(--red, #ef4444)",
                  background: "rgba(239,68,68,0.1)",
                  border: "1px solid rgba(239,68,68,0.25)",
                  padding: "10px 14px",
                  borderRadius: "12px",
                }}
              >
                {errorMsg}
              </div>
            )}

            <div
              className="full"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
                marginTop: "6px",
              }}
            >
              <button
                type="button"
                className={smtpConfigured ? "btn-3d-glass" : "btn-3d-primary"}
                disabled={sending}
                onClick={() => handleSend("gmail_compose")}
              >
                <Icon name="mail" />
                Open in Gmail &amp; Save to Excel
              </button>

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn-3d-emerald"
                  disabled={sending}
                  onClick={() => handleSend("log")}
                >
                  Log Sent &amp; Save Excel
                </button>
                <button
                  type="button"
                  className={smtpConfigured ? "btn-3d-primary" : "btn-3d-glass"}
                  disabled={sending}
                  onClick={() => handleSend("smtp")}
                  title={
                    smtpConfigured
                      ? "Send directly via configured SMTP"
                      : "Requires SMTP_USER and SMTP_PASS in .env.local"
                  }
                >
                  {sending ? "Sending…" : "Send via SMTP"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Saved Outreach Log Panel */}
      <div className="panel-3d" style={{ marginTop: "20px" }}>
        <div className="card-head">
          <div>
            <h3>Saved Outreach Log (Synced to {excelPath})</h3>
            <div className="sub">Every recorded outreach email is automatically saved into the Email Outreach Excel sheet</div>
          </div>
        </div>

        {logs.length === 0 ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              padding: "18px",
              borderRadius: "18px",
              border: "1px dashed var(--line)",
              background: "rgba(108, 123, 255, 0.04)",
            }}
          >
            <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect x="6" y="10" width="36" height="28" rx="8" fill="rgba(108,123,255,0.14)" stroke="var(--c1)" strokeWidth="2" />
              <path d="M10 15l14 10 14-10" stroke="var(--c2)" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <div>
              <strong style={{ fontSize: "14px" }}>Ready for your first outreach dispatch</strong>
              <div className="sub" style={{ fontSize: "12.5px" }}>
                Send, open in Gmail, or log an email above to automatically create and sync {excelPath}.
              </div>
            </div>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="tbl" style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
                  <th style={{ padding: "10px 8px" }}>Date</th>
                  <th style={{ padding: "10px 8px" }}>Company</th>
                  <th style={{ padding: "10px 8px" }}>Recipient</th>
                  <th style={{ padding: "10px 8px" }}>Subject</th>
                  <th style={{ padding: "10px 8px" }}>Channel</th>
                  <th style={{ padding: "10px 8px" }}>Status</th>
                  <th style={{ padding: "10px 8px" }}>Sent By</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => {
                  const pillCls =
                    log.status === "SENT"
                      ? "sent"
                      : log.status === "FAILED"
                        ? "failed"
                        : "queued";
                  return (
                    <tr key={log._id} style={{ borderBottom: "1px solid var(--line)" }}>
                      <td style={{ padding: "10px 8px", whiteSpace: "nowrap" }}>
                        {new Date(log.sentAt).toLocaleString()}
                      </td>
                      <td style={{ padding: "10px 8px", fontWeight: 600 }}>{log.companyName}</td>
                      <td style={{ padding: "10px 8px" }}>{log.to}</td>
                      <td style={{ padding: "10px 8px" }}>{log.subject}</td>
                      <td style={{ padding: "10px 8px" }}>{log.channel}</td>
                      <td style={{ padding: "10px 8px" }}>
                        <span className={`status-pill-3d ${pillCls}`}>
                          <i />
                          {log.status}
                        </span>
                      </td>
                      <td style={{ padding: "10px 8px" }}>{log.sentBy}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {toastMsg && <div className="toast show">{toastMsg}</div>}
    </section>
  );
}
