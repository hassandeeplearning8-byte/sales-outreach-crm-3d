"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/SvgIcons";
import { useTheme } from "@/components/ThemeProvider";
import { SECTORS } from "@/components/DashboardShell";
import { CustomDropdown } from "@/components/CustomDropdown";

interface Lead {
  id: string;
  stage: string;
  sector: string;
  company: string;
  domain: string;
  contact: string;
  email?: string;
  assignedIntern?: string;
  notes?: string;
  painPoints?: string[];
  aiSummary?: string;
  recommendedAngle?: string;
  suggestedEmail?: string;
}

interface UserProfile {
  id: string;
  username: string;
  email: string;
  role: "ADMIN" | "VIEWER";
}

const STAGES = [
  { id: "RESEARCHED", name: "Researched", sub: "LinkedIn & domain profiled", c: "#3b5bf5" },
  { id: "OUTREACH_SENT", name: "Outreach Sent", sub: "InMail / Note dispatched", c: "#f59e0b" },
  { id: "MEETING_BOOKED", name: "Meeting Booked", sub: "Discovery call scheduled", c: "#14b46b" },
  { id: "DEMO_HELD", name: "Demo Held", sub: "Pitch & battlecards shown", c: "#8b5cf6" },
  { id: "QUALIFIED", name: "Qualified / Proposal", sub: "Budget & proposal under review", c: "#0ea5a5" },
  { id: "CLOSED_WON", name: "Closed Won", sub: "Signed contract / Converted", c: "#22a34a" },
];

export default function LeadsPage() {
  const router = useRouter();
  const { targetSector, setTargetSector } = useTheme();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [teamInterns, setTeamInterns] = useState<string[]>(["intern.sales"]);
  const [internFilter, setInternFilter] = useState<string>("all");

  const [view, setView] = useState<"board" | "grid">("board");
  const [pipelineScope, setPipelineScope] = useState<"active" | "unassigned">("active");
  const [search, setSearch] = useState("");
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modals
  const [dossierLead, setDossierLead] = useState<Lead | null>(null);
  const [emailLead, setEmailLead] = useState<Lead | null>(null);
  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [emailSending, setEmailSending] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedAddStage, setSelectedAddStage] = useState("RESEARCHED");
  const [newCompany, setNewCompany] = useState("");
  const [newDomain, setNewDomain] = useState("");
  const [newContact, setNewContact] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newSector, setNewSector] = useState("Supply Chain");
  const [newAssignedIntern, setNewAssignedIntern] = useState("intern.sales");

  // Load current session user
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((res) => {
        if (res.user) {
          setCurrentUser(res.user);
          if (res.user.role === "VIEWER") {
            setInternFilter(res.user.username);
          }
        }
      })
      .catch(() => null);

    // If admin, load list of team users for assignments
    fetch("/api/users")
      .then((r) => r.json())
      .then((res) => {
        if (res.data && Array.isArray(res.data)) {
          const names = res.data.map((u: any) => u.username);
          if (names.length > 0) setTeamInterns(names);
        }
      })
      .catch(() => null);
  }, []);

  const loadLeads = () => {
    fetch("/api/clients")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          const mapped: Lead[] = res.data.map((l: any) => ({
            id: l._id || l.id,
            stage: l.status || "RESEARCHED",
            sector: l.industry || "General B2B",
            company: l.companyName,
            domain: l.domain || "company.com",
            contact: l.contactName || "Contact Lead",
            email: l.contactEmail || "",
            assignedIntern: l.assignedIntern || "intern.sales",
            painPoints: l.painPoints || [],
            aiSummary: l.aiSummary || "",
            recommendedAngle: l.recommendedAngle || "",
            suggestedEmail: l.suggestedEmail || "",
          }));
          setLeads(mapped);
        }
      })
      .catch(() => null)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const activeLeadsCount = leads.filter(
    (l) => l.stage !== "UNASSIGNED" && l.assignedIntern !== "Unassigned"
  ).length;

  const unassignedLeadsCount = leads.filter(
    (l) => l.stage === "UNASSIGNED" || l.assignedIntern === "Unassigned"
  ).length;

  const visibleLeads = leads.filter((l) => {
    const isUnassigned = l.stage === "UNASSIGNED" || l.assignedIntern === "Unassigned";

    if (pipelineScope === "active" && isUnassigned) return false;
    if (pipelineScope === "unassigned" && !isUnassigned) return false;

    const matchesSector =
      targetSector === "all" ||
      l.sector.toLowerCase().includes(targetSector.toLowerCase()) ||
      targetSector.toLowerCase().includes(l.sector.toLowerCase());

    const matchesSearch =
      !search ||
      [l.company, l.domain, l.contact, l.email, l.sector, l.assignedIntern]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesIntern =
      internFilter === "all" ||
      l.assignedIntern?.toLowerCase() === internFilter.toLowerCase();

    return matchesSector && matchesSearch && matchesIntern;
  });

  const stageOf = (id: string) => STAGES.find((s) => s.id === id) || STAGES[0];

  const initials = (n: string) =>
    n
      .replace(/^(Dr\.?|Mr\.?|Ms\.?)\s+/i, "")
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 1)
      .join("")
      .toUpperCase();

  // Drag and drop handlers
  const handleDragStart = (id: string) => {
    setDraggedId(id);
  };

  const handleDragOver = (e: React.DragEvent, stageId: string) => {
    e.preventDefault();
    setDragOverStage(stageId);
  };

  const handleDrop = async (stageId: string) => {
    if (!draggedId) return;
    const targetLead = leads.find((l) => l.id === draggedId);
    if (!targetLead) return;

    if (targetLead.stage !== stageId) {
      const updated = leads.map((l) =>
        l.id === draggedId ? { ...l, stage: stageId } : l
      );
      setLeads(updated);
      showToast(`${targetLead.company} moved to ${stageOf(stageId).name}`);

      try {
        await fetch(`/api/clients/${draggedId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: stageId }),
        });
      } catch {
        // Optimistic UI maintained
      }
    }

    setDraggedId(null);
    setDragOverStage(null);
  };

  // Reassign Lead (Admin only)
  const handleReassignLead = async (leadId: string, newIntern: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, assignedIntern: newIntern } : l))
    );
    if (dossierLead && dossierLead.id === leadId) {
      setDossierLead({ ...dossierLead, assignedIntern: newIntern });
    }
    showToast(`Lead reassigned to ${newIntern}`);

    try {
      await fetch(`/api/clients/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignedIntern: newIntern }),
      });
    } catch {
      // Optimistic state preserved
    }
  };

  // Delete Lead (Admin only)
  const handleDeleteLead = async (leadId: string, companyName: string) => {
    if (!confirm(`Are you sure you want to delete ${companyName}?`)) return;

    setLeads((prev) => prev.filter((l) => l.id !== leadId));
    if (dossierLead && dossierLead.id === leadId) setDossierLead(null);
    showToast(`${companyName} deleted from pipeline`);

    try {
      await fetch(`/api/clients/${leadId}`, { method: "DELETE" });
    } catch {
      // Optimistic delete
    }
  };

  // Quick Claim Lead from Unassigned Pool
  const handleClaimLead = async (leadId: string, company: string) => {
    const targetIntern = currentUser?.role === "VIEWER" ? currentUser.username : "ahmerkhan";
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? { ...l, assignedIntern: targetIntern, stage: "RESEARCHED" }
          : l
      )
    );
    showToast(`${company} claimed and moved to ${targetIntern}'s Active Pipeline!`);

    try {
      await fetch(`/api/clients/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignedIntern: targetIntern, status: "RESEARCHED" }),
      });
    } catch {
      // Retain optimistic state
    }
  };

  // Add lead
  const handleSaveProspect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newContact.trim()) return;

    const assigned = currentUser?.role === "ADMIN" ? newAssignedIntern : (currentUser?.username || "intern.sales");
    const optimisticId = `lead-${Date.now()}`;
    const newLeadItem: Lead = {
      id: optimisticId,
      company: newCompany.trim(),
      domain: newDomain.trim() || "company.com",
      contact: newContact.trim(),
      email: newEmail.trim(),
      sector: newSector,
      stage: selectedAddStage,
      assignedIntern: assigned,
      painPoints: [],
    };

    setLeads((prev) => [newLeadItem, ...prev]);
    setAddModalOpen(false);
    showToast(`${newCompany} assigned to ${assigned}`);

    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: newCompany.trim(),
          domain: newDomain.trim() || "company.com",
          contactName: newContact.trim(),
          contactEmail: newEmail.trim(),
          industry: newSector,
          status: selectedAddStage,
          assignedIntern: assigned,
        }),
      }).then((r) => r.json());

      if (res.success && res.data) {
        setLeads((prev) =>
          prev.map((l) => (l.id === optimisticId ? { ...l, id: res.data._id } : l))
        );
      }
    } catch {
      // Optimistic save maintained
    }

    setNewCompany("");
    setNewDomain("");
    setNewContact("");
  };

  // Funnel calculations
  const totalCount = leads.length;
  const wonCount = leads.filter((l) => l.stage === "CLOSED_WON").length;
  const advCount = leads.filter((l) =>
    ["MEETING_BOOKED", "DEMO_HELD", "QUALIFIED", "CLOSED_WON"].includes(l.stage)
  ).length;
  const winRate = totalCount > 0 ? Math.round((wonCount / totalCount) * 100) : 0;
  const maxStageCount = Math.max(
    1,
    ...STAGES.map((s) => visibleLeads.filter((l) => l.stage === s.id).length)
  );

  const isAdmin = currentUser?.role === "ADMIN";

  return (
    <section className="page" id="p-leads">
      {/* Page Header */}
      <div className="phead">
        <div className="reveal" style={{ "--d": 80 } as React.CSSProperties}>
          <div className="titlerow">
            <h1 className="ptitle">LinkedIn Pipeline Board</h1>
            <span className="badge" id="leadCount">
              {visibleLeads.length} {isAdmin ? "Team Leads" : "My Leads"}
            </span>
            {isAdmin && (
              <span className="tag" style={{ background: "rgba(255, 122, 69, 0.15)", color: "var(--brand-primary, #FF784A)", fontSize: "11.5px", fontWeight: 700, padding: "4px 10px", borderRadius: "8px" }}>
                Admin Mode &bull; Full Pipeline Control
              </span>
            )}
          </div>
          <p className="psub">
            {isAdmin
              ? "Distribute researched prospects to interns, track conversion velocity, and manage pipeline assignment."
              : "Track your assigned LinkedIn prospects from initial outreach touchpoints to scheduled discovery calls."}
          </p>
        </div>

        <div className="titlerow reveal" style={{ "--d": 160 } as React.CSSProperties}>
          <div className="seg glass light" style={{ marginRight: "4px" }}>
            <button
              type="button"
              className={pipelineScope === "active" ? "active" : ""}
              onClick={() => setPipelineScope("active")}
            >
              Active Pipeline ({activeLeadsCount})
            </button>
            <button
              type="button"
              className={pipelineScope === "unassigned" ? "active" : ""}
              onClick={() => {
                setPipelineScope("unassigned");
                setView("grid");
              }}
            >
              Unassigned Pool ({unassignedLeadsCount})
            </button>
          </div>

          <div className="seg glass light" id="viewSeg">
            <button
              type="button"
              className={view === "board" ? "active" : ""}
              onClick={() => setView("board")}
            >
              <Icon name="board" />
              Trello Board
            </button>
            <button
              type="button"
              className={view === "grid" ? "active" : ""}
              onClick={() => setView("grid")}
            >
              <Icon name="grid" />
              Grid View
            </button>
          </div>

          <button
            className="btn btn-outline"
            type="button"
            onClick={() => {
              window.location.href = "/api/export/excel";
              showToast("Exporting CRM & Outreach data to Excel (.xlsx)...");
            }}
          >
            <Icon name="download" />
            Export Excel
          </button>

          <button
            className="btn btn-ink"
            type="button"
            id="addProspect"
            onClick={() => {
              setSelectedAddStage("RESEARCHED");
              setAddModalOpen(true);
            }}
          >
            <Icon name="plus" />
            Add &amp; Assign Prospect
          </button>
        </div>
      </div>

      {/* 4 KPIs */}
      <div className="kpis" id="leadKpis">
        <div className="kpi reveal" style={{ "--d": 120 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="users" />
          </div>
          <small>{isAdmin ? "Total Team Leads" : "My Active Leads"}</small>
          <b>{totalCount}</b>
          <em>Across {new Set(leads.map((l) => l.sector)).size} sectors</em>
        </div>

        <div className="kpi b reveal" style={{ "--d": 210 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="cal" />
          </div>
          <small>Reached meeting stage</small>
          <b>{advCount}</b>
          <em>Discovery or later</em>
        </div>

        <div className="kpi g reveal" style={{ "--d": 300 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="bolt" />
          </div>
          <small>Closed won</small>
          <b>{wonCount}</b>
          <em>Signed contracts</em>
        </div>

        <div className="kpi k reveal" style={{ "--d": 390 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="shield" />
          </div>
          <small>Win rate</small>
          <b>{winRate}%</b>
          <em>Won &divide; total</em>
        </div>
      </div>

      {/* Pipeline Funnel */}
      <div className="funnel card reveal" id="funnel" style={{ "--d": 200 } as React.CSSProperties}>
        <div className="card-head">
          <div>
            <h3>Pipeline funnel</h3>
            <div className="sub">Where prospects sit in the conversion lifecycle</div>
          </div>
        </div>

        {STAGES.map((s) => {
          const count = visibleLeads.filter((l) => l.stage === s.id).length;
          const pct = Math.max((count / maxStageCount) * 100, count ? 10 : 3);
          return (
            <div key={s.id} className="fun-row">
              <span>{s.name}</span>
              <div className="fbar" style={{ "--dc": s.c } as React.CSSProperties}>
                <i style={{ width: `${pct}%` }}></i>
              </div>
              <b>{count}</b>
            </div>
          );
        })}
      </div>

      {/* Filter Row with Admin Assignee Filter */}
      <div className="filters reveal" style={{ "--d": 220 } as React.CSSProperties}>
        <label className="field grow">
          <Icon name="search" />
          <input
            id="lq"
            placeholder="Search company, contact, sector, assignee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoComplete="off"
          />
        </label>

        {/* Admin Team Filter */}
        {isAdmin && (
          <CustomDropdown
            variant="pill"
            value={internFilter}
            onChange={setInternFilter}
            aria-label="Filter by assigned intern"
            options={[
              { value: "all", label: "All Team Leads" },
              ...teamInterns.map((name) => ({ value: name, label: name })),
            ]}
          />
        )}

        <CustomDropdown
          variant="pill"
          value={targetSector}
          onChange={setTargetSector}
          aria-label="Filter target sector"
          options={[
            { value: "all", label: "All Target Sectors" },
            ...SECTORS.map((s) => ({ value: s, label: s })),
          ]}
        />

        <span className="hint">
          <i></i>Drag cards between columns to advance stages
        </span>
      </div>

      {/* View Mode: Kanban Board */}
      {view === "board" && (
        <div className="board" id="board">
          {STAGES.map((s, si) => {
            const items = visibleLeads.filter((l) => l.stage === s.id);
            const isOver = dragOverStage === s.id;
            return (
              <div
                key={s.id}
                className={`col reveal ${isOver ? "over" : ""}`}
                style={
                  {
                    "--dc": s.c,
                    "--d": 300 + si * 80,
                  } as React.CSSProperties
                }
                onDragOver={(e) => handleDragOver(e, s.id)}
                onDrop={() => handleDrop(s.id)}
              >
                <div className="col-h">
                  <span className="dot"></span>
                  {s.name}
                  <span className="count">{items.length}</span>
                  <button
                    className="add"
                    type="button"
                    aria-label={`Add to ${s.name}`}
                    onClick={() => {
                      setSelectedAddStage(s.id);
                      setAddModalOpen(true);
                    }}
                  >
                    <Icon name="plus" />
                  </button>
                </div>

                <div className="col-sub">{s.sub}</div>

                <div
                  className="col-cards"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    maxHeight: "calc(100vh - 310px)",
                    overflowY: "auto",
                    paddingRight: "4px",
                  }}
                >
                  {items.length > 0 ? (
                    items.map((l, idx) => (
                      <div
                        key={l.id}
                        className={`lead item ${draggedId === l.id ? "dragging" : ""}`}
                        draggable
                        onDragStart={() => handleDragStart(l.id)}
                        style={
                          {
                            "--dc": s.c,
                            "--d": 300 + idx * 50,
                          } as React.CSSProperties
                        }
                      >
                        <div className="lead-top">
                          <span className="tagchip">
                            <i className="stage-dot" style={{ backgroundColor: s.c }}></i>
                            {l.sector}
                          </span>
                          <span className="domain">{l.domain}</span>
                        </div>
                        <h5>{l.company}</h5>
                        <div className="lead-foot">
                          <span className="ini">{initials(l.contact)}</span>
                          <span className="nm">{l.contact}</span>
                          {l.assignedIntern && (
                            <span style={{ fontSize: "11px", color: "var(--muted)", marginLeft: "auto", marginRight: "6px" }}>
                              @{l.assignedIntern.replace(/^(intern\.|sales\.)/, "")}
                            </span>
                          )}
                          <button
                            className="dossier"
                            type="button"
                            onClick={() => setDossierLead(l)}
                          >
                            <Icon name="bolt" style={{ width: 10, height: 10, display: "inline", verticalAlign: -1, marginRight: 3 }} />
                            Dossier
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="empty-col">
                      {loading ? "Loading…" : "Drop a card here"}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Mode: Grid View */}
      {view === "grid" && (
        <div className="glist on" id="glist">
          <div className="grow-row head" style={{ gridTemplateColumns: "1.6fr 1fr 1.1fr 1.5fr 1fr 0.9fr 1fr auto" }}>
            <span>Company</span>
            <span>Sector</span>
            <span>Contact</span>
            <span>Email</span>
            <span>Assigned Intern</span>
            <span>Stage</span>
            <span>Domain</span>
            <span>Action</span>
          </div>
          {visibleLeads.length > 0 ? (
            visibleLeads.map((l) => {
              const s = stageOf(l.stage);
              return (
                <div key={l.id} className="grow-row item" style={{ gridTemplateColumns: "1.6fr 1fr 1.1fr 1.5fr 1fr 0.9fr 1fr auto", alignItems: "center" }}>
                  <b>{l.company}</b>
                  <span>{l.sector}</span>
                  <span>{l.contact}</span>
                  <span
                    style={{
                      fontSize: "12.5px",
                      color: l.email ? "var(--text-muted)" : "var(--text-dim)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={l.email || "No email"}
                  >
                    {l.email || "—"}
                  </span>
                  <span>
                    <span className="tag" style={{ fontSize: "11.5px", padding: "2px 8px" }}>
                      {l.assignedIntern || "Unassigned"}
                    </span>
                  </span>
                  <span
                    className="stage-pill"
                    style={{ "--dc": s.c } as React.CSSProperties}
                  >
                    <i></i>
                    {s.name}
                  </span>
                  <span className="domain">{l.domain}</span>
                  <div style={{ display: "flex", gap: "6px" }}>
                    {(l.stage === "UNASSIGNED" || l.assignedIntern === "Unassigned") && (
                      <button
                        className="btn btn-ink"
                        type="button"
                        style={{ padding: "4px 10px", fontSize: "11px", fontWeight: 600 }}
                        onClick={() => handleClaimLead(l.id, l.company)}
                      >
                        Claim Lead
                      </button>
                    )}
                    <button
                      className="btn btn-ink"
                      type="button"
                      style={{ padding: "4px 10px", fontSize: "11px", fontWeight: 600 }}
                      onClick={() => {
                        const raw = l.suggestedEmail || "";
                        const subjMatch = raw.match(/^Subject:\s*(.+)/im);
                        const defaultSubj = subjMatch
                          ? subjMatch[1].trim()
                          : `${l.company} — Quick Introduction`;
                        const defaultBody = raw
                          ? raw.replace(/^Subject:\s*.+\r?\n+/im, "").trim()
                          : `Hi ${l.contact},\n\nI hope you're doing well. I noticed ${l.company} is growing in ${l.sector} and wanted to share how we help teams automate outreach and procurement workflows.\n\nWould you be open to a quick 15-minute call this week?\n\nBest regards,\nSales Outreach Team`;
                        setEmailLead(l);
                        setEmailTo(l.email || "");
                        setEmailSubject(defaultSubj);
                        setEmailBody(defaultBody);
                        setEmailError(null);
                      }}
                    >
                      Send Email
                    </button>
                    <button
                      className="dossier"
                      type="button"
                      onClick={() => setDossierLead(l)}
                    >
                      Dossier
                    </button>
                    {isAdmin && (
                      <button
                        className="btn btn-outline"
                        type="button"
                        style={{ padding: "4px 8px", fontSize: "11px", color: "var(--red)" }}
                        onClick={() => handleDeleteLead(l.id, l.company)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="empty-col" style={{ margin: "20px 0" }}>
              {loading ? "Loading leads from database…" : "No prospects match your filters"}
            </div>
          )}
        </div>
      )}

      {/* Add & Assign Prospect Modal */}
      {addModalOpen && (
        <div className="modal-wrap open" onClick={() => setAddModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-h">
              <div>
                <h3>Add &amp; Assign Prospect</h3>
                <p>New prospects are profiled with AI and assigned to a sales intern.</p>
              </div>
              <button
                className="round"
                type="button"
                aria-label="Close"
                onClick={() => setAddModalOpen(false)}
              >
                <Icon name="x" />
              </button>
            </div>

            <form className="form" onSubmit={handleSaveProspect}>
              <div className="full">
                <label>Company Name</label>
                <input
                  className="inp"
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  required
                  placeholder="e.g. Orion Healthcare Logistics"
                />
              </div>

              <div>
                <label>Website Domain</label>
                <input
                  className="inp"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  placeholder="orionhealth.com"
                />
              </div>

              <div>
                <label>Target Sector</label>
                <CustomDropdown
                  variant="inp"
                  value={newSector}
                  onChange={setNewSector}
                  options={SECTORS}
                />
              </div>

              <div>
                <label>Decision Maker Contact</label>
                <input
                  className="inp"
                  value={newContact}
                  onChange={(e) => setNewContact(e.target.value)}
                  required
                  placeholder="e.g. Ayesha Khan"
                />
              </div>

              <div>
                <label>Contact Email</label>
                <input
                  className="inp"
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="e.g. ayesha@company.com"
                />
              </div>

              <div>
                <label>Initial Pipeline Stage</label>
                <CustomDropdown
                  variant="inp"
                  value={selectedAddStage}
                  onChange={setSelectedAddStage}
                  options={STAGES.map((s) => ({ value: s.id, label: s.name }))}
                />
              </div>

              {/* Admin Assignee Selector */}
              {isAdmin && (
                <div className="full">
                  <label>Assign to Sales Intern</label>
                  <CustomDropdown
                    variant="inp"
                    value={newAssignedIntern}
                    onChange={setNewAssignedIntern}
                    options={teamInterns.map((name) => ({ value: name, label: name }))}
                  />
                </div>
              )}

              <div className="full foot">
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button className="btn btn-ink" type="submit">
                  <Icon name="plus" />
                  Add &amp; Assign Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Prospect Dossier Modal with Admin Reassign & Delete */}
      {dossierLead && (
        <div className="modal-wrap open" onClick={() => setDossierLead(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-h">
              <div>
                <h3>{dossierLead.company}</h3>
                <p>Prospect dossier &amp; AI qualification signals</p>
              </div>
              <button
                className="round"
                type="button"
                aria-label="Close"
                onClick={() => setDossierLead(null)}
              >
                <Icon name="x" />
              </button>
            </div>

            <div className="kv">
              <div>
                <small>Sector</small>
                <b>{dossierLead.sector}</b>
              </div>
              <div>
                <small>Domain</small>
                <b>{dossierLead.domain}</b>
              </div>
              <div>
                <small>Primary Contact</small>
                <b>{dossierLead.contact}</b>
              </div>
              <div>
                <small>Pipeline Stage</small>
                <b style={{ color: stageOf(dossierLead.stage).c }}>
                  {stageOf(dossierLead.stage).name}
                </b>
              </div>
            </div>

            {/* Admin Lead Assignment Control */}
            {isAdmin && (
              <div style={{ marginTop: "16px", padding: "14px", borderRadius: "14px", background: "var(--line)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "14px" }}>
                <div>
                  <small style={{ display: "block", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: "var(--muted)" }}>Assigned Intern</small>
                  <b style={{ fontSize: "13.5px", color: "var(--text)" }}>{dossierLead.assignedIntern || "Unassigned"}</b>
                </div>
                <div style={{ minWidth: "180px" }}>
                  <CustomDropdown
                    variant="inp"
                    value={dossierLead.assignedIntern || teamInterns[0]}
                    onChange={(val) => handleReassignLead(dossierLead.id, val)}
                    options={teamInterns.map((name) => ({ value: name, label: `Reassign: ${name}` }))}
                  />
                </div>
              </div>
            )}

            <div className="sec">
              <h6>Buying signals &amp; Pain Points</h6>
              <ul>
                {dossierLead.painPoints && dossierLead.painPoints.length > 0 ? (
                  dossierLead.painPoints.map((sig, idx) => <li key={idx}>{sig}</li>)
                ) : (
                  <li>Identified via LinkedIn profile research for {dossierLead.company}.</li>
                )}
              </ul>
            </div>

            {dossierLead.aiSummary && (
              <div className="sec">
                <h6>AI Research Summary</h6>
                <p style={{ fontSize: "13px", lineHeight: "1.6", color: "var(--text)" }}>
                  {dossierLead.aiSummary}
                </p>
              </div>
            )}

            <div className="sec">
              <h6>Recommended Angle</h6>
              <ul>
                <li>
                  {dossierLead.recommendedAngle ||
                    (dossierLead.sector.includes("SaaS") || dossierLead.sector.includes("Healthcare")
                      ? "HR Agent: Autonomous recruitment & candidate screening"
                      : "Procurement Agent: AI procurement & stock cover copilot")}
                </li>
              </ul>
            </div>

            <div className="foot" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                {isAdmin && (
                  <button
                    className="btn btn-outline"
                    type="button"
                    style={{ color: "var(--red)", borderColor: "var(--red)" }}
                    onClick={() => handleDeleteLead(dossierLead.id, dossierLead.company)}
                  >
                    Delete Lead
                  </button>
                )}
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() => setDossierLead(null)}
                >
                  Close
                </button>
                <button
                  className="btn btn-green"
                  type="button"
                  onClick={() => {
                    const comp = dossierLead.company;
                    const cont = dossierLead.contact;
                    setDossierLead(null);
                    router.push(`/meetings?company=${encodeURIComponent(comp)}&contact=${encodeURIComponent(cont)}`);
                  }}
                >
                  <Icon name="cal" />
                  Book Meeting
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Send Email Modal */}
      {emailLead && (
        <div className="modal-wrap open" onClick={() => setEmailLead(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "560px" }}>
            <div className="modal-h">
              <div>
                <h3>Send Email to {emailLead.contact}</h3>
                <p>{emailLead.company} • {emailLead.sector}</p>
              </div>
              <button
                className="round"
                type="button"
                onClick={() => setEmailLead(null)}
                aria-label="Close"
              >
                <Icon name="x" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setEmailSending(true);
                setEmailError(null);
                try {
                  const res = await fetch("/api/email/send", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      to: emailTo,
                      subject: emailSubject,
                      body: emailBody,
                      leadId: emailLead.id,
                      companyName: emailLead.company,
                      contactName: emailLead.contact,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok || !data.success) {
                    setEmailError(data.error || "Failed to send email.");
                  } else {
                    if (emailLead.stage === "RESEARCHED") {
                      setLeads((prev) =>
                        prev.map((item) =>
                          item.id === emailLead.id ? { ...item, stage: "OUTREACH_SENT" } : item
                        )
                      );
                    }
                    showToast(`Email sent to ${emailTo}`);
                    setEmailLead(null);
                  }
                } catch (err) {
                  setEmailError(err instanceof Error ? err.message : "Network error while sending email.");
                } finally {
                  setEmailSending(false);
                }
              }}
              className="form-grid"
            >
              <div className="full">
                <label>To</label>
                <input
                  className="inp"
                  type="email"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  required
                  placeholder="prospect@company.com"
                />
              </div>
              <div className="full">
                <label>Subject</label>
                <input
                  className="inp"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  required
                />
              </div>
              <div className="full">
                <label>Message</label>
                <textarea
                  className="inp"
                  rows={7}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  required
                  style={{ resize: "vertical", fontFamily: "inherit" }}
                />
              </div>
              {emailError && (
                <div className="full" style={{ fontSize: "12.5px", color: "var(--red)", background: "rgba(239,68,68,0.08)", padding: "10px 12px", borderRadius: "8px" }}>
                  {emailError}
                </div>
              )}
              <div className="full foot" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginTop: "6px" }}>
                <a
                  className="btn btn-outline"
                  href={`https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(emailTo)}&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in Gmail
                </a>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    className="btn btn-outline"
                    type="button"
                    onClick={() => setEmailLead(null)}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn btn-ink"
                    type="submit"
                    disabled={emailSending}
                  >
                    {emailSending ? "Sending…" : "Send Email"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMsg && <div className="toast show">{toastMsg}</div>}
    </section>
  );
}
