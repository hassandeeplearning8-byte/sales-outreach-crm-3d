"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import * as XLSX from "xlsx";
import { Icon } from "@/components/SvgIcons";
import { CustomDropdown } from "@/components/CustomDropdown";

interface Lead {
  id: string;
  stage: string;
  sector: string;
  company: string;
  domain: string;
  contact: string;
  assignedIntern?: string;
  notes?: string;
}

const STAGES = [
  { id: "UNASSIGNED", name: "Unassigned Pool" },
  { id: "RESEARCHED", name: "Researched" },
  { id: "OUTREACH_SENT", name: "Outreach Sent" },
  { id: "MEETING_BOOKED", name: "Meeting Booked" },
  { id: "DEMO_HELD", name: "Demo Held" },
  { id: "QUALIFIED", name: "Qualified / Proposal" },
  { id: "CLOSED_WON", name: "Closed Won" },
];

const SECTORS = [
  "Supply Chain",
  "B2B SaaS / Cloud",
  "Pharmaceutical",
  "Healthcare",
  "Manufacturing",
  "Technology & Services",
];

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [teamInterns, setTeamInterns] = useState<string[]>([
    "ahmerkhan",
    "shaharyar",
    "abis",
    "preety",
  ]);
  const [loading, setLoading] = useState(true);
  const [internFilter, setInternFilter] = useState<string>("all");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Table Multi-Selection State
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [bulkTargetIntern, setBulkTargetIntern] = useState<string>("ahmerkhan");
  const [bulkTargetStage, setBulkTargetStage] = useState<string>("RESEARCHED");
  const [isBulkAssigning, setIsBulkAssigning] = useState(false);

  // Batch Pool Distribution Modal State
  const [batchDistributeOpen, setBatchDistributeOpen] = useState(false);
  const [distributeCount, setDistributeCount] = useState<number>(25);
  const [distributeTargetIntern, setDistributeTargetIntern] = useState<string>("ahmerkhan");
  const [distributeStage, setDistributeStage] = useState<string>("RESEARCHED");
  const [isDistributing, setIsDistributing] = useState(false);

  // Add Prospect Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newCompany, setNewCompany] = useState("");
  const [newDomain, setNewDomain] = useState("");
  const [newContact, setNewContact] = useState("");
  const [newSector, setNewSector] = useState("Supply Chain");
  const [newStage, setNewStage] = useState("RESEARCHED");
  const [newDealValue, setNewDealValue] = useState("");
  const [newAssignedIntern, setNewAssignedIntern] = useState("ahmerkhan");
  const [savingProspect, setSavingProspect] = useState(false);

  // Batch Leads Import Modal
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchDefaultIntern, setBatchDefaultIntern] = useState("ahmerkhan");
  const [batchFile, setBatchFile] = useState<File | null>(null);
  const [batchRows, setBatchRows] = useState<any[]>([]);
  const [parsingFile, setParsingFile] = useState(false);
  const [uploadingBatch, setUploadingBatch] = useState(false);
  const [batchError, setBatchError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadData = () => {
    // 1. Fetch leads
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
            assignedIntern: l.assignedIntern || "Unassigned",
            notes: l.notes,
          }));
          setLeads(mapped);
        }
      })
      .catch(() => null)
      .finally(() => setLoading(false));

    // 2. Fetch team interns from MongoDB Atlas
    fetch("/api/users")
      .then((r) => r.json())
      .then((res) => {
        if (res.data && Array.isArray(res.data)) {
          const names = res.data
            .filter((u: any) => u.role === "VIEWER")
            .map((u: any) => u.username);
          if (names.length > 0) {
            setTeamInterns(names);
            setNewAssignedIntern(names[0]);
            setBatchDefaultIntern(names[0]);
          }
        }
      })
      .catch(() => null);
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Reassign Lead to Intern
  const handleReassign = async (leadId: string, internUsername: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, assignedIntern: internUsername } : l))
    );
    showToast(`Lead assigned to ${internUsername}`);

    try {
      await fetch(`/api/clients/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignedIntern: internUsername }),
      });
    } catch {
      // Retain optimistic state
    }
  };

  // Move Lead Stage
  const handleStageChange = async (leadId: string, stageId: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, stage: stageId } : l))
    );
    showToast(`Stage updated to ${stageId.replace(/_/g, " ")}`);

    try {
      await fetch(`/api/clients/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: stageId }),
      });
    } catch {
      // Retain optimistic state
    }
  };

  // Delete Lead
  const handleDelete = async (leadId: string, company: string) => {
    if (!confirm(`Are you sure you want to permanently delete ${company} from pipeline?`)) return;

    setLeads((prev) => prev.filter((l) => l.id !== leadId));
    setSelectedLeadIds((prev) => prev.filter((id) => id !== leadId));
    showToast(`${company} deleted from database`);

    try {
      await fetch(`/api/clients/${leadId}`, { method: "DELETE" });
    } catch {
      // Retain optimistic delete
    }
  };

  // Execute Batch Pool Allocation (count-based from available unassigned pool)
  const handleExecuteBatchDistribute = async () => {
    if (distributeCount <= 0 || !distributeTargetIntern) {
      showToast("Please specify a valid quantity and intern.");
      return;
    }

    setIsDistributing(true);
    try {
      const res = await fetch("/api/admin/leads/batch-assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "count",
          count: distributeCount,
          targetIntern: distributeTargetIntern,
          targetStage: distributeStage,
        }),
      }).then((r) => r.json());

      if (res.success) {
        showToast(`Allocated ${res.count} leads to @${distributeTargetIntern}`);
        setBatchDistributeOpen(false);
        loadData();
      } else {
        showToast(res.error || "Failed to distribute leads");
      }
    } catch {
      showToast("Network error during lead distribution");
    } finally {
      setIsDistributing(false);
    }
  };

  // Execute Bulk Assignment for Selected Rows
  const handleExecuteBulkAssignSelected = async () => {
    if (selectedLeadIds.length === 0 || !bulkTargetIntern) return;
    setIsBulkAssigning(true);

    try {
      const res = await fetch("/api/admin/leads/batch-assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "ids",
          leadIds: selectedLeadIds,
          targetIntern: bulkTargetIntern,
          targetStage: bulkTargetStage,
        }),
      }).then((r) => r.json());

      if (res.success) {
        showToast(`Assigned ${res.count} accounts to @${bulkTargetIntern}`);
        setSelectedLeadIds([]);
        loadData();
      } else {
        showToast(res.error || "Failed to assign selected leads");
      }
    } catch {
      showToast("Network error during bulk assignment");
    } finally {
      setIsBulkAssigning(false);
    }
  };

  // Execute Bulk Delete for Selected Rows
  const handleExecuteBulkDeleteSelected = async () => {
    if (selectedLeadIds.length === 0) return;
    if (!confirm(`Are you sure you want to permanently delete ${selectedLeadIds.length} accounts from the pipeline?`)) return;

    try {
      const res = await fetch("/api/admin/leads/batch-assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "delete",
          leadIds: selectedLeadIds,
        }),
      }).then((r) => r.json());

      if (res.success) {
        showToast(`Deleted ${res.count} accounts from database`);
        setSelectedLeadIds([]);
        loadData();
      } else {
        showToast(res.error || "Failed to delete selected leads");
      }
    } catch {
      showToast("Network error during bulk deletion");
    }
  };

  // Save new prospect single
  const handleCreateProspect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newContact.trim()) return;

    setSavingProspect(true);
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: newCompany.trim(),
          domain: newDomain.trim() || "company.com",
          contactName: newContact.trim(),
          industry: newSector,
          status: newStage,
          dealValue: Number(newDealValue) || 0,
          assignedIntern: newAssignedIntern,
        }),
      }).then((r) => r.json());

      if (res.success) {
        showToast(`Prospect created and assigned to ${newAssignedIntern}`);
        setAddModalOpen(false);
        setNewCompany("");
        setNewDomain("");
        setNewContact("");
        loadData();
      } else {
        showToast(res.error || "Failed to create prospect");
      }
    } catch {
      showToast("Network error creating prospect");
    } finally {
      setSavingProspect(false);
    }
  };

  // Download Sample Template (CSV)
  const handleDownloadSampleCsv = () => {
    const headers = [
      "Company Name",
      "Domain",
      "Contact Name",
      "Contact Title",
      "Contact Email",
      "Industry",
      "Stage",
      "Deal Value",
      "Assigned Intern",
      "Notes",
    ];

    const sampleRows = [
      [
        "Apex Cloud Global",
        "apexcloud.io",
        "Sara Mansoor",
        "VP Business Development",
        "sara.mansoor@apexcloud.io",
        "B2B SaaS / Cloud",
        "RESEARCHED",
        "5000",
        "ahmerkhan",
        "Targeting GCC enterprise expansion",
      ],
      [
        "Zenith Pharma Laboratories",
        "zenithpharma.com",
        "Dr. Bilal Aslam",
        "Head of Supply Chain",
        "bilal@zenithpharma.com",
        "Pharmaceutical",
        "OUTREACH_SENT",
        "12000",
        "shaharyar",
        "Seeking automated vendor comparison portal",
      ],
      [
        "Nexus Retail Logistics",
        "nexuslogistics.pk",
        "Tariq Mehmood",
        "Director Operations",
        "tariq@nexuslogistics.pk",
        "Supply Chain",
        "RESEARCHED",
        "3500",
        "abis",
        "Multi-depot stock cover optimization",
      ],
      [
        "Synthetix AI Solutions",
        "synthetix.ai",
        "Elena Rostova",
        "Chief Revenue Officer",
        "elena@synthetix.ai",
        "Technology & Services",
        "QUALIFIED",
        "8500",
        "preety",
        "Series-B SDR scaling requirements",
      ],
    ];

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...sampleRows.map((r) => r.map((cell) => `"${cell}"`).join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "sales_leads_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle File Input Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setBatchFile(file);
    setBatchError(null);
    setParsingFile(true);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const buffer = evt.target?.result;
        if (!buffer) throw new Error("Could not read file");

        const workbook = XLSX.read(buffer, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonRows: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

        if (!Array.isArray(jsonRows) || jsonRows.length === 0) {
          setBatchError("File is empty or contains no parseable data rows.");
          setBatchRows([]);
        } else {
          setBatchRows(jsonRows);
        }
      } catch (err: any) {
        setBatchError(`Parsing error: ${err.message || "Failed to parse file format."}`);
        setBatchRows([]);
      } finally {
        setParsingFile(false);
      }
    };

    reader.onerror = () => {
      setBatchError("Failed to read file.");
      setParsingFile(false);
    };

    reader.readAsArrayBuffer(file);
  };

  // Submit Batch Upload to API
  const handleExecuteBatchUpload = async () => {
    if (batchRows.length === 0) return;

    setUploadingBatch(true);
    setBatchError(null);

    try {
      const res = await fetch("/api/clients/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leads: batchRows,
          defaultIntern: batchDefaultIntern,
        }),
      }).then((r) => r.json());

      if (res.success) {
        showToast(`Successfully imported ${res.count} leads to MongoDB Atlas!`);
        setBatchModalOpen(false);
        setBatchFile(null);
        setBatchRows([]);
        if (fileInputRef.current) fileInputRef.current.value = "";
        loadData();
      } else {
        setBatchError(res.error || "Failed to import leads. Please verify column formatting.");
      }
    } catch {
      setBatchError("Network error while submitting batch leads.");
    } finally {
      setUploadingBatch(false);
    }
  };

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      const matchSearch =
        !search ||
        [l.company, l.domain, l.contact, l.sector, l.assignedIntern]
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchIntern =
        internFilter === "all" ||
        (internFilter === "unassigned"
          ? l.assignedIntern === "Unassigned"
          : l.assignedIntern === internFilter);

      const matchStage = stageFilter === "all" || l.stage === stageFilter;

      return matchSearch && matchIntern && matchStage;
    });
  }, [leads, search, internFilter, stageFilter]);

  const unassignedCount = useMemo(() => {
    return leads.filter((l) => l.assignedIntern === "Unassigned" || l.stage === "UNASSIGNED").length;
  }, [leads]);

  const isAllSelected = useMemo(() => {
    return filteredLeads.length > 0 && filteredLeads.every((l) => selectedLeadIds.includes(l.id));
  }, [filteredLeads, selectedLeadIds]);

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(filteredLeads.map((l) => l.id));
    }
  };

  const toggleSelectLead = (id: string) => {
    setSelectedLeadIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section className="page" id="p-admin-leads">
      {/* Toast Notification */}
      {toastMsg && (
        <div
          style={{
            position: "fixed",
            bottom: "30px",
            right: "30px",
            background: "#111827",
            color: "#ffffff",
            padding: "12px 20px",
            borderRadius: "12px",
            fontSize: "13px",
            fontWeight: 600,
            zIndex: 9999,
            boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Icon name="shield" style={{ width: "16px", height: "16px", color: "var(--c1, #8a7bff)" }} />
          {toastMsg}
        </div>
      )}

      {/* Page Header */}
      <div className="phead">
        <div className="reveal" style={{ "--d": 80 } as React.CSSProperties}>
          <h1 className="ptitle">Lead Distribution &amp; Pipeline Engine</h1>
          <p className="psub">
            Assign prospects to sales interns, balance territory workloads, and manage company accounts across all stages.
          </p>
        </div>

        <div className="titlerow reveal" style={{ "--d": 160 } as React.CSSProperties}>
          <button
            className="btn btn-outline"
            type="button"
            onClick={() => {
              window.location.href = "/api/export/excel";
              showToast("Exporting CRM & Outreach workbook (.xlsx)...");
            }}
            style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
          >
            <Icon name="download" />
            Export Excel (.xlsx)
          </button>
          <button
            className="btn btn-outline"
            type="button"
            onClick={() => setBatchModalOpen(true)}
            style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
          >
            <Icon name="upload" />
            Batch Import (CSV / Excel)
          </button>
          <button
            className="btn btn-ink"
            type="button"
            onClick={() => {
              setDistributeCount(Math.min(50, unassignedCount || 10));
              setBatchDistributeOpen(true);
            }}
            style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
          >
            <Icon name="bolt" />
            Batch Distribute Pool ({unassignedCount})
          </button>
          <button
            className="btn btn-ink"
            type="button"
            onClick={() => setAddModalOpen(true)}
          >
            <Icon name="plus" />
            Add Prospect
          </button>
        </div>
      </div>

      {/* 5 KPIs */}
      <div className="kpis" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
        <div className="kpi reveal" style={{ "--d": 100 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="users" />
          </div>
          <small>Total Prospects</small>
          <b>{leads.length}</b>
          <em>Across all sectors</em>
        </div>

        <div className="kpi reveal" style={{ "--d": 140 } as React.CSSProperties}>
          <div className="kic" style={{ background: "rgba(245, 158, 11, 0.15)", color: "#f59e0b" }}>
            <Icon name="bolt" />
          </div>
          <small>Unassigned Pool</small>
          <b style={{ color: unassignedCount > 0 ? "var(--text, #111)" : "var(--text-muted, #777)" }}>{unassignedCount}</b>
          <em>Ready to distribute</em>
        </div>

        <div className="kpi b reveal" style={{ "--d": 180 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="mail" />
          </div>
          <small>In Outreach</small>
          <b>{leads.filter((l) => l.stage === "OUTREACH_SENT").length}</b>
          <em>Touches dispatched</em>
        </div>

        <div className="kpi g reveal" style={{ "--d": 260 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="cal" />
          </div>
          <small>Meetings Booked</small>
          <b>{leads.filter((l) => l.stage === "MEETING_BOOKED").length}</b>
          <em>Discovery calls</em>
        </div>

        <div className="kpi k reveal" style={{ "--d": 340 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="shield" />
          </div>
          <small>Closed Deals</small>
          <b>{leads.filter((l) => l.stage === "CLOSED_WON").length}</b>
          <em>Won accounts</em>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="card reveal"
        style={{
          "--d": 200,
          marginBottom: "20px",
          display: "flex",
          gap: "14px",
          alignItems: "center",
          flexWrap: "wrap",
          padding: "16px 20px",
        } as React.CSSProperties}
      >
        <div style={{ flex: 1, minWidth: "220px" }}>
          <input
            type="text"
            placeholder="Search by company, contact, or sector..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              padding: "9px 14px",
              borderRadius: "10px",
              border: "1px solid var(--border-color, rgba(0,0,0,0.1))",
              background: "var(--card-subtle, rgba(0,0,0,0.02))",
              fontSize: "13px",
            }}
          />
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted, #777)" }}>
            Intern Filter:
          </span>
          <select
            value={internFilter}
            onChange={(e) => setInternFilter(e.target.value)}
            style={{
              padding: "8px 12px",
              borderRadius: "8px",
              border: "1px solid var(--border-color, rgba(0,0,0,0.1))",
              background: "var(--card-bg, #fff)",
              fontSize: "13px",
            }}
          >
            <option value="all">All Interns</option>
            <option value="unassigned">Unassigned Only ({unassignedCount})</option>
            {teamInterns.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted, #777)" }}>
            Stage:
          </span>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            style={{
              padding: "8px 12px",
              borderRadius: "8px",
              border: "1px solid var(--border-color, rgba(0,0,0,0.1))",
              background: "var(--card-bg, #fff)",
              fontSize: "13px",
            }}
          >
            <option value="all">All Pipeline Stages</option>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Directory Table */}
      <div className="card reveal" style={{ "--d": 260, padding: 0, overflow: "hidden" } as React.CSSProperties}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ background: "var(--card-subtle, rgba(0,0,0,0.03))", borderBottom: "1px solid var(--border-color, rgba(0,0,0,0.08))" }}>
                <th style={{ width: "40px", padding: "14px 14px 14px 18px", textAlign: "center" }}>
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={toggleSelectAll}
                    style={{ cursor: "pointer", width: "16px", height: "16px", accentColor: "var(--c1, #8a7bff)" }}
                    title={isAllSelected ? "Deselect all" : "Select all visible"}
                  />
                </th>
                <th style={{ textAlign: "left", padding: "14px 18px", fontWeight: 600 }}>Target Company</th>
                <th style={{ textAlign: "left", padding: "14px 18px", fontWeight: 600 }}>Decision Maker</th>
                <th style={{ textAlign: "left", padding: "14px 18px", fontWeight: 600 }}>Sector</th>
                <th style={{ textAlign: "left", padding: "14px 18px", fontWeight: 600 }}>Pipeline Stage</th>
                <th style={{ textAlign: "left", padding: "14px 18px", fontWeight: 600 }}>Assigned Intern</th>
                <th style={{ textAlign: "right", padding: "14px 18px", fontWeight: 600 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.length > 0 ? (
                filteredLeads.map((lead) => {
                  const isSelected = selectedLeadIds.includes(lead.id);
                  return (
                    <tr
                      key={lead.id}
                      style={{
                        borderBottom: "1px solid var(--border-color, rgba(0,0,0,0.05))",
                        background: isSelected ? "rgba(138, 123, 255, 0.08)" : "transparent",
                        transition: "background 0.15s ease",
                      }}
                    >
                      <td style={{ width: "40px", padding: "14px 14px 14px 18px", textAlign: "center" }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectLead(lead.id)}
                          style={{ cursor: "pointer", width: "16px", height: "16px", accentColor: "var(--c1, #8a7bff)" }}
                        />
                      </td>
                      <td style={{ padding: "14px 18px" }}>
                        <b style={{ display: "block", fontSize: "14px" }}>{lead.company}</b>
                        <span style={{ fontSize: "11px", color: "var(--text-muted, #777)" }}>
                          {lead.domain}
                        </span>
                      </td>
                      <td style={{ padding: "14px 18px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span style={{ fontWeight: 500 }}>{lead.contact}</span>
                        </div>
                      </td>
                      <td style={{ padding: "14px 18px" }}>
                        <span className="tag" style={{ fontSize: "11px" }}>
                          {lead.sector}
                        </span>
                      </td>
                      <td style={{ padding: "14px 18px" }}>
                        <select
                          value={lead.stage}
                          onChange={(e) => handleStageChange(lead.id, e.target.value)}
                          style={{
                            padding: "6px 10px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: 500,
                            border: "1px solid var(--border-color, rgba(0,0,0,0.1))",
                            background: "var(--card-bg, #fff)",
                            color: "var(--text, #111)",
                          }}
                        >
                          {STAGES.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "14px 18px" }}>
                        <select
                          value={lead.assignedIntern || "Unassigned"}
                          onChange={(e) => handleReassign(lead.id, e.target.value)}
                          style={{
                            padding: "6px 10px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: 600,
                            border: "1px solid var(--border-color, rgba(0,0,0,0.1))",
                            background:
                              lead.assignedIntern === "Unassigned"
                                ? "rgba(239, 68, 68, 0.08)"
                                : "var(--card-bg, #fff)",
                            color:
                              lead.assignedIntern === "Unassigned"
                                ? "#ef4444"
                                : "var(--text, #111)",
                          }}
                        >
                          <option value="Unassigned">Unassigned</option>
                          {teamInterns.map((name) => (
                            <option key={name} value={name}>
                              {name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: "14px 18px", textAlign: "right" }}>
                        <button
                          className="btn btn-outline btn-sm"
                          type="button"
                          style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.3)" }}
                          onClick={() => handleDelete(lead.id, lead.company)}
                          title="Delete Lead"
                        >
                          <Icon name="x" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} style={{ padding: "40px", textAlign: "center", color: "var(--text-muted, #777)" }}>
                    {loading ? "Loading leads from database..." : "No leads matching criteria."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Single Prospect Modal */}
      {addModalOpen && (
        <div className="modal-wrap open" onClick={() => setAddModalOpen(false)}>
          <div className="modal" style={{ maxWidth: "560px" }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-h">
              <div>
                <h3>Add New Prospect Account</h3>
                <p>Register verified company and assign immediately to a sales intern.</p>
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

            <form onSubmit={handleCreateProspect}>
              <div style={{ display: "grid", gap: "14px", padding: "20px 24px" }}>
                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Global Logistics"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Company Website / Domain
                  </label>
                  <input
                    type="text"
                    placeholder="apexlogistics.com"
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Decision Maker Contact *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sara Mansoor - VP of BD"
                    value={newContact}
                    onChange={(e) => setNewContact(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                      Target Sector
                    </label>
                    <select
                      value={newSector}
                      onChange={(e) => setNewSector(e.target.value)}
                      style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                    >
                      {SECTORS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                      Assign to Intern *
                    </label>
                    <select
                      value={newAssignedIntern}
                      onChange={(e) => setNewAssignedIntern(e.target.value)}
                      style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                    >
                      {teamInterns.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                    Estimated Deal Value ($) (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 5000"
                    value={newDealValue}
                    onChange={(e) => setNewDealValue(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--border-color, #ccc)" }}
                  />
                </div>
              </div>

              <div className="modal-f" style={{ padding: "16px 24px", borderTop: "1px solid var(--border-color, #eee)", display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-ink"
                  disabled={savingProspect}
                >
                  {savingProspect ? "Saving..." : "Save Prospect"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Batch Import CSV / Excel Modal */}
      {batchModalOpen && (
        <div className="modal-wrap open" onClick={() => setBatchModalOpen(false)}>
          <div
            className="modal"
            style={{ maxWidth: "780px", maxHeight: "90vh", display: "flex", flexDirection: "column" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-h">
              <div>
                <h3>Batch Import Prospects (CSV / Excel)</h3>
                <p>Upload a spreadsheet to automatically populate verified pipeline leads into MongoDB Atlas.</p>
              </div>
              <button
                className="round"
                type="button"
                aria-label="Close"
                onClick={() => setBatchModalOpen(false)}
              >
                <Icon name="x" />
              </button>
            </div>

            <div style={{ padding: "20px 24px", overflowY: "auto", flex: 1, display: "grid", gap: "18px" }}>
              {/* Expected Format Card */}
              <div
                style={{
                  background: "var(--card-subtle, rgba(0,0,0,0.02))",
                  border: "1px solid var(--border-color, rgba(0,0,0,0.08))",
                  borderRadius: "12px",
                  padding: "16px 20px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <b style={{ fontSize: "13px" }}>Supported Spreadsheet Columns</b>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={handleDownloadSampleCsv}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px" }}
                  >
                    <Icon name="download" />
                    Download Sample Template (.CSV)
                  </button>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "10px", fontSize: "12px" }}>
                  <div style={{ padding: "8px 10px", background: "var(--card-bg, #fff)", borderRadius: "8px", border: "1px solid var(--border-color, #eee)" }}>
                    <b style={{ color: "var(--c1, #8a7bff)" }}>Company Name *</b>
                    <span style={{ display: "block", color: "var(--text-muted, #777)", fontSize: "11px" }}>e.g. Acme Tech Global</span>
                  </div>
                  <div style={{ padding: "8px 10px", background: "var(--card-bg, #fff)", borderRadius: "8px", border: "1px solid var(--border-color, #eee)" }}>
                    <b style={{ color: "var(--c1, #8a7bff)" }}>Contact Name *</b>
                    <span style={{ display: "block", color: "var(--text-muted, #777)", fontSize: "11px" }}>e.g. John Doe</span>
                  </div>
                  <div style={{ padding: "8px 10px", background: "var(--card-bg, #fff)", borderRadius: "8px", border: "1px solid var(--border-color, #eee)" }}>
                    <b>Domain</b>
                    <span style={{ display: "block", color: "var(--text-muted, #777)", fontSize: "11px" }}>e.g. acme.com</span>
                  </div>
                  <div style={{ padding: "8px 10px", background: "var(--card-bg, #fff)", borderRadius: "8px", border: "1px solid var(--border-color, #eee)" }}>
                    <b>Contact Title</b>
                    <span style={{ display: "block", color: "var(--text-muted, #777)", fontSize: "11px" }}>e.g. VP of Sales</span>
                  </div>
                  <div style={{ padding: "8px 10px", background: "var(--card-bg, #fff)", borderRadius: "8px", border: "1px solid var(--border-color, #eee)" }}>
                    <b>Contact Email</b>
                    <span style={{ display: "block", color: "var(--text-muted, #777)", fontSize: "11px" }}>e.g. john@acme.com</span>
                  </div>
                  <div style={{ padding: "8px 10px", background: "var(--card-bg, #fff)", borderRadius: "8px", border: "1px solid var(--border-color, #eee)" }}>
                    <b>Industry / Sector</b>
                    <span style={{ display: "block", color: "var(--text-muted, #777)", fontSize: "11px" }}>e.g. B2B SaaS, Supply Chain</span>
                  </div>
                  <div style={{ padding: "8px 10px", background: "var(--card-bg, #fff)", borderRadius: "8px", border: "1px solid var(--border-color, #eee)" }}>
                    <b>Pipeline Stage</b>
                    <span style={{ display: "block", color: "var(--text-muted, #777)", fontSize: "11px" }}>RESEARCHED, OUTREACH_SENT</span>
                  </div>
                  <div style={{ padding: "8px 10px", background: "var(--card-bg, #fff)", borderRadius: "8px", border: "1px solid var(--border-color, #eee)" }}>
                    <b>Deal Value ($)</b>
                    <span style={{ display: "block", color: "var(--text-muted, #777)", fontSize: "11px" }}>e.g. 5000, 12000 (Optional)</span>
                  </div>
                  <div style={{ padding: "8px 10px", background: "var(--card-bg, #fff)", borderRadius: "8px", border: "1px solid var(--border-color, #eee)" }}>
                    <b>Assigned Intern</b>
                    <span style={{ display: "block", color: "var(--text-muted, #777)", fontSize: "11px" }}>ahmerkhan, shaharyar, etc.</span>
                  </div>
                </div>
              </div>

              {/* Upload Dropzone */}
              <div
                style={{
                  border: "2px dashed var(--border-color, rgba(0,0,0,0.15))",
                  borderRadius: "14px",
                  padding: "30px 20px",
                  textAlign: "center",
                  cursor: "pointer",
                  background: batchFile ? "var(--card-subtle, rgba(0,0,0,0.02))" : "transparent",
                  transition: "all 0.2s ease",
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                  style={{ display: "none" }}
                  onChange={handleFileChange}
                />
                <div style={{ display: "inline-flex", padding: "12px", borderRadius: "50%", background: "var(--card-subtle, rgba(0,0,0,0.05))", marginBottom: "12px" }}>
                  <Icon name="upload" style={{ width: "24px", height: "24px" }} />
                </div>
                {batchFile ? (
                  <div>
                    <b style={{ fontSize: "14px", display: "block", color: "var(--text, #111)" }}>
                      {batchFile.name}
                    </b>
                    <span style={{ fontSize: "12px", color: "var(--text-muted, #777)" }}>
                      {(batchFile.size / 1024).toFixed(1)} KB &bull; {parsingFile ? "Parsing spreadsheet..." : `${batchRows.length} rows loaded`}
                    </span>
                  </div>
                ) : (
                  <div>
                    <b style={{ fontSize: "14px", display: "block" }}>Click to select or drag and drop spreadsheet</b>
                    <span style={{ fontSize: "12px", color: "var(--text-muted, #777)" }}>
                      Supports .CSV, .XLSX, and .XLS files
                    </span>
                  </div>
                )}
              </div>

              {/* Fallback Intern Setting */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
                <div>
                  <b style={{ fontSize: "13px", display: "block" }}>Default Assigned Intern</b>
                  <span style={{ fontSize: "11px", color: "var(--text-muted, #777)" }}>
                    Applied to prospects that do not have an intern specified in the spreadsheet
                  </span>
                </div>
                <select
                  value={batchDefaultIntern}
                  onChange={(e) => setBatchDefaultIntern(e.target.value)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "8px",
                    border: "1px solid var(--border-color, rgba(0,0,0,0.12))",
                    background: "var(--card-bg, #fff)",
                    fontSize: "13px",
                    fontWeight: 600,
                  }}
                >
                  <option value="Unassigned">Leave Unassigned</option>
                  {teamInterns.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Error Alert */}
              {batchError && (
                <div
                  style={{
                    padding: "12px 16px",
                    borderRadius: "8px",
                    background: "rgba(239, 68, 68, 0.1)",
                    border: "1px solid rgba(239, 68, 68, 0.25)",
                    color: "#dc2626",
                    fontSize: "12px",
                  }}
                >
                  <b>Error:</b> {batchError}
                </div>
              )}

              {/* Live Preview Table */}
              {batchRows.length > 0 && (
                <div style={{ border: "1px solid var(--border-color, rgba(0,0,0,0.08))", borderRadius: "10px", overflow: "hidden" }}>
                  <div style={{ padding: "10px 14px", background: "var(--card-subtle, rgba(0,0,0,0.03))", borderBottom: "1px solid var(--border-color, rgba(0,0,0,0.06))", display: "flex", justifyContent: "space-between" }}>
                    <b style={{ fontSize: "12px" }}>Spreadsheet Data Preview (Showing first {Math.min(5, batchRows.length)} of {batchRows.length} rows)</b>
                    <span style={{ fontSize: "11px", color: "var(--c1, #8a7bff)", fontWeight: 600 }}>Ready to import</span>
                  </div>
                  <div style={{ overflowX: "auto", maxHeight: "180px" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "11px" }}>
                      <thead>
                        <tr style={{ background: "var(--card-bg, #fff)", borderBottom: "1px solid var(--border-color, #eee)" }}>
                          <th style={{ padding: "8px 12px", textAlign: "left" }}>Company</th>
                          <th style={{ padding: "8px 12px", textAlign: "left" }}>Contact</th>
                          <th style={{ padding: "8px 12px", textAlign: "left" }}>Domain</th>
                          <th style={{ padding: "8px 12px", textAlign: "left" }}>Industry</th>
                          <th style={{ padding: "8px 12px", textAlign: "left" }}>Stage</th>
                          <th style={{ padding: "8px 12px", textAlign: "left" }}>Assigned Intern</th>
                        </tr>
                      </thead>
                      <tbody>
                        {batchRows.slice(0, 5).map((row, idx) => {
                          const comp = row["Company Name"] || row["Company"] || row.companyName || row.company || "—";
                          const cont = row["Contact Name"] || row["Contact"] || row.contactName || row.contact || "—";
                          const dom = row["Domain"] || row["Website"] || row.domain || row.website || "auto";
                          const ind = row["Industry"] || row["Sector"] || row.industry || row.sector || "Technology";
                          const stg = row["Stage"] || row["Status"] || row.stage || row.status || "RESEARCHED";
                          const intn = row["Assigned Intern"] || row["Intern"] || row.assignedIntern || batchDefaultIntern;

                          return (
                            <tr key={idx} style={{ borderBottom: "1px solid var(--border-color, #f4f4f4)" }}>
                              <td style={{ padding: "8px 12px", fontWeight: 600 }}>{comp}</td>
                              <td style={{ padding: "8px 12px" }}>{cont}</td>
                              <td style={{ padding: "8px 12px", color: "var(--text-muted, #777)" }}>{dom}</td>
                              <td style={{ padding: "8px 12px" }}>{ind}</td>
                              <td style={{ padding: "8px 12px" }}>
                                <span className="tag" style={{ fontSize: "10px" }}>{stg}</span>
                              </td>
                              <td style={{ padding: "8px 12px", fontWeight: 500 }}>{intn}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            <div
              className="modal-f"
              style={{
                padding: "16px 24px",
                borderTop: "1px solid var(--border-color, #eee)",
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
              }}
            >
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setBatchModalOpen(false)}
                disabled={uploadingBatch}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-ink"
                onClick={handleExecuteBatchUpload}
                disabled={uploadingBatch || batchRows.length === 0}
                style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
              >
                <Icon name="upload" />
                {uploadingBatch ? "Importing to Database..." : `Import ${batchRows.length} Leads`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Bulk Action Bar for Selected Leads */}
      {selectedLeadIds.length > 0 && (
        <div
          style={{
            position: "fixed",
            bottom: "28px",
            left: "50%",
            transform: "translateX(-50%)",
            background: "var(--card-bg, #ffffff)",
            border: "1px solid var(--border-color, rgba(0,0,0,0.15))",
            borderRadius: "50px",
            padding: "10px 24px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
            boxShadow: "0 16px 40px rgba(0,0,0,0.22)",
            backdropFilter: "blur(20px)",
            zIndex: 9000,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span
              style={{
                background: "var(--c1, #8a7bff)",
                color: "#ffffff",
                padding: "3px 10px",
                borderRadius: "20px",
                fontSize: "12px",
                fontWeight: 700,
              }}
            >
              {selectedLeadIds.length}
            </span>
            <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text, #111)" }}>
              Selected
            </span>
          </div>

          <div style={{ height: "20px", width: "1px", background: "var(--border-color, rgba(0,0,0,0.15))" }}></div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "12px", fontWeight: 500, color: "var(--text-muted, #777)" }}>
              Assign to:
            </span>
            <select
              value={bulkTargetIntern}
              onChange={(e) => setBulkTargetIntern(e.target.value)}
              style={{
                padding: "6px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border-color, rgba(0,0,0,0.15))",
                background: "var(--card-subtle, rgba(0,0,0,0.03))",
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              {teamInterns.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "12px", fontWeight: 500, color: "var(--text-muted, #777)" }}>
              Stage:
            </span>
            <select
              value={bulkTargetStage}
              onChange={(e) => setBulkTargetStage(e.target.value)}
              style={{
                padding: "6px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border-color, rgba(0,0,0,0.15))",
                background: "var(--card-subtle, rgba(0,0,0,0.03))",
                fontSize: "12px",
                fontWeight: 500,
              }}
            >
              {STAGES.filter((s) => s.id !== "UNASSIGNED").map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-ink btn-sm"
            onClick={handleExecuteBulkAssignSelected}
            disabled={isBulkAssigning}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px" }}
          >
            <Icon name="bolt" />
            {isBulkAssigning ? "Assigning..." : "Assign Selected"}
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleExecuteBulkDeleteSelected}
            style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.3)", fontSize: "12px" }}
          >
            Delete
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setSelectedLeadIds([])}
            style={{ fontSize: "12px" }}
          >
            Cancel
          </button>
        </div>
      )}

      {/* Batch Distribute Pool Modal */}
      {batchDistributeOpen && (
        <div className="modal-wrap open" onClick={() => setBatchDistributeOpen(false)}>
          <div
            className="modal"
            style={{ maxWidth: "580px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-h">
              <div>
                <h3>Batch Distribute Leads to Intern</h3>
                <p>Allocate a batch of unassigned pool prospects to an intern&apos;s active pipeline.</p>
              </div>
              <button
                className="round"
                type="button"
                aria-label="Close"
                onClick={() => setBatchDistributeOpen(false)}
              >
                <Icon name="x" />
              </button>
            </div>

            <div style={{ padding: "20px 24px", display: "grid", gap: "18px" }}>
              {/* Pool Status Pill */}
              <div
                style={{
                  background: "var(--card-subtle, rgba(0,0,0,0.03))",
                  border: "1px solid var(--border-color, rgba(0,0,0,0.1))",
                  borderRadius: "12px",
                  padding: "14px 18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <span style={{ fontSize: "12px", color: "var(--text-muted, #777)", display: "block" }}>
                    Available Unassigned Pool
                  </span>
                  <b style={{ fontSize: "18px", color: "var(--text, #111)" }}>
                    {unassignedCount} Accounts Ready
                  </b>
                </div>
                <span
                  className="tag"
                  style={{
                    background: unassignedCount > 0 ? "rgba(34, 197, 94, 0.12)" : "rgba(239, 68, 68, 0.12)",
                    color: unassignedCount > 0 ? "#16a34a" : "#ef4444",
                    fontWeight: 600,
                  }}
                >
                  {unassignedCount > 0 ? "Pool Active" : "Pool Empty"}
                </span>
              </div>

              {/* Number to Assign */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <label style={{ fontSize: "12px", fontWeight: 600 }}>
                    Allocation Quantity
                  </label>
                  <span style={{ fontSize: "11px", color: "var(--text-muted, #777)" }}>
                    Max: {unassignedCount}
                  </span>
                </div>

                <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                  {[10, 25, 50, 100].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`btn btn-sm ${distributeCount === preset ? "btn-ink" : "btn-outline"}`}
                      disabled={unassignedCount === 0}
                      onClick={() => setDistributeCount(Math.min(preset, unassignedCount))}
                      style={{ flex: 1 }}
                    >
                      {preset}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`btn btn-sm ${distributeCount === unassignedCount && unassignedCount > 0 ? "btn-ink" : "btn-outline"}`}
                    disabled={unassignedCount === 0}
                    onClick={() => setDistributeCount(unassignedCount)}
                    style={{ flex: 1 }}
                  >
                    All ({unassignedCount})
                  </button>
                </div>

                <input
                  type="number"
                  min={1}
                  max={unassignedCount || 1}
                  value={distributeCount}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10) || 0;
                    setDistributeCount(Math.max(1, Math.min(val, unassignedCount || 1)));
                  }}
                  disabled={unassignedCount === 0}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    border: "1px solid var(--border-color, rgba(0,0,0,0.12))",
                    background: "var(--card-bg, #fff)",
                    fontSize: "14px",
                    fontWeight: 600,
                  }}
                />
              </div>

              {/* Target Intern Dropdown */}
              <div>
                <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                  Assign to Sales Intern *
                </label>
                <select
                  value={distributeTargetIntern}
                  onChange={(e) => setDistributeTargetIntern(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    border: "1px solid var(--border-color, rgba(0,0,0,0.12))",
                    background: "var(--card-bg, #fff)",
                    fontSize: "13px",
                    fontWeight: 600,
                  }}
                >
                  {teamInterns.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Target Stage Dropdown */}
              <div>
                <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                  Transition to Stage *
                </label>
                <select
                  value={distributeStage}
                  onChange={(e) => setDistributeStage(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "8px",
                    border: "1px solid var(--border-color, rgba(0,0,0,0.12))",
                    background: "var(--card-bg, #fff)",
                    fontSize: "13px",
                  }}
                >
                  <option value="RESEARCHED">Researched (Intern priority prospecting)</option>
                  <option value="OUTREACH_SENT">Outreach Sent (Direct touch campaign)</option>
                </select>
              </div>

              {/* Allocation Summary Card */}
              <div
                style={{
                  padding: "12px 16px",
                  borderRadius: "10px",
                  background: "rgba(138, 123, 255, 0.08)",
                  border: "1px solid rgba(138, 123, 255, 0.2)",
                  fontSize: "12px",
                  lineHeight: "1.6",
                }}
              >
                <b>Distribution Summary:</b> {distributeCount} prospect account{distributeCount > 1 ? "s" : ""} will be assigned to <b>@{distributeTargetIntern}</b> in <b>{distributeStage.replace(/_/g, " ")}</b> status. Only @{distributeTargetIntern} will see these leads in their rep workstation.
              </div>
            </div>

            <div
              className="modal-f"
              style={{
                padding: "16px 24px",
                borderTop: "1px solid var(--border-color, #eee)",
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
              }}
            >
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setBatchDistributeOpen(false)}
                disabled={isDistributing}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-ink"
                onClick={handleExecuteBatchDistribute}
                disabled={isDistributing || unassignedCount === 0 || distributeCount <= 0}
                style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
              >
                <Icon name="bolt" />
                {isDistributing ? "Allocating..." : `Allocate ${distributeCount} Leads`}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
