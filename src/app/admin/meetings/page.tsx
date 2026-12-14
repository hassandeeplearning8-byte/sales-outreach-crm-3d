"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Icon } from "@/components/SvgIcons";
import { CustomDropdown } from "@/components/CustomDropdown";

interface MeetingItem {
  id: string;
  date: string;
  time: string;
  dur: number;
  type: string;
  tcls: "green" | "blue" | "amber";
  status: "Scheduled" | "Completed" | "Rescheduled" | "No-Show" | "Cancelled";
  title: string;
  company: string;
  contact: string;
  email?: string;
  host: string;
  hostRole: string;
  meetingLink?: string;
}

const statusCls: Record<string, string> = {
  Scheduled: "green",
  Completed: "blue",
  Rescheduled: "amber",
  "No-Show": "red",
  Cancelled: "red",
};

export default function AdminMeetingsPage() {
  const [meetings, setMeetings] = useState<MeetingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modals
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [formCompany, setFormCompany] = useState("");
  const [formContact, setFormContact] = useState("");
  const [formType, setFormType] = useState("15-Min Discovery");
  const [formDate, setFormDate] = useState("2026-11-12");
  const [formTime, setFormTime] = useState("15:00");
  const [formDur, setFormDur] = useState(20);
  const [formHost, setFormHost] = useState("Senior Account Executive");

  const loadMeetings = () => {
    fetch("/api/meetings")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          const mapped: MeetingItem[] = res.data.map((m: any) => ({
            id: m._id || m.id,
            date: m.date,
            time: m.startTime || "14:00",
            dur: m.durationMinutes || 20,
            type: m.meetingType === "PRODUCT_DEMO" ? "Product Demo" : "15-Min Discovery",
            tcls: m.meetingType === "PRODUCT_DEMO" ? "green" : "blue",
            status: m.status === "SCHEDULED" ? "Scheduled" : (m.status || "Scheduled"),
            title: m.title || `Discovery Call: ${m.companyName}`,
            company: m.companyName,
            contact: m.contactName,
            email: m.contactEmail,
            host: m.hostName || "Senior Account Executive",
            hostRole: m.hostRole || "Enterprise Solutions Lead",
            meetingLink: m.meetingLink || "https://meet.google.com/demo",
          }));
          setMeetings(mapped);
        }
      })
      .catch(() => null)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMeetings();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  // Reassign Host AE
  const handleReassignHost = async (meetingId: string, newHost: string) => {
    const role = newHost === "Sales Director" ? "Growth Lead" : "Enterprise Solutions Lead";
    setMeetings((prev) =>
      prev.map((m) => (m.id === meetingId ? { ...m, host: newHost, hostRole: role } : m))
    );
    showToast(`Assigned host updated to ${newHost}`);

    try {
      await fetch("/api/meetings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: meetingId, hostName: newHost, hostRole: role }),
      });
    } catch {
      // Ignore
    }
  };

  // Update Status
  const handleUpdateStatus = async (meetingId: string, status: any) => {
    setMeetings((prev) =>
      prev.map((m) => (m.id === meetingId ? { ...m, status } : m))
    );
    showToast(`Meeting marked as ${status}`);

    try {
      await fetch("/api/meetings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: meetingId, status }),
      });
    } catch {
      // Ignore
    }
  };

  // Delete / Cancel Meeting
  const handleDeleteMeeting = async (meetingId: string) => {
    if (!confirm("Are you sure you want to cancel and remove this scheduled meeting?")) return;

    setMeetings((prev) => prev.filter((m) => m.id !== meetingId));
    showToast("Meeting removed from company calendar");

    try {
      await fetch(`/api/meetings?id=${meetingId}`, { method: "DELETE" });
    } catch {
      // Ignore
    }
  };

  // Book Meeting
  const handleBookMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCompany.trim() || !formContact.trim()) return;

    const isDemo = formType === "Product Demo";
    try {
      const res = await fetch("/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: formCompany.trim(),
          contactName: formContact.trim(),
          meetingType: isDemo ? "PRODUCT_DEMO" : "DISCOVERY_CALL",
          date: formDate,
          startTime: formTime,
          durationMinutes: Number(formDur),
          hostName: formHost,
          hostRole: formHost === "Sales Director" ? "Growth Lead" : "Enterprise Solutions Lead",
        }),
      }).then((r) => r.json());

      if (res.success) {
        showToast(`Meeting scheduled with ${formCompany}`);
        setScheduleModalOpen(false);
        setFormCompany("");
        setFormContact("");
        loadMeetings();
      }
    } catch {
      showToast("Network error scheduling meeting");
    }
  };

  const filteredMeetings = meetings.filter(
    (m) => filter === "all" || m.status.toLowerCase() === filter.toLowerCase()
  );

  const upcomingCount = meetings.filter((m) => m.status === "Scheduled").length;
  const completedCount = meetings.filter((m) => m.status === "Completed").length;
  const totalMins = meetings
    .filter((m) => m.status === "Scheduled")
    .reduce((acc, curr) => acc + curr.dur, 0);

  // Exact 7-day Monday-to-Sunday week strip
  const weekDays = useMemo(() => {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));

    const days = [];
    const todayIso = today.toISOString().split("T")[0];

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = d.toISOString().split("T")[0];
      const has = meetings.some((m) => m.date === iso && m.status !== "No-Show" && m.status !== "Cancelled");

      days.push({
        dayName: d.toLocaleDateString("en-US", { weekday: "short" }),
        dayNum: d.getDate(),
        iso,
        has,
        isToday: iso === todayIso,
      });
    }
    return days;
  }, [meetings]);

  const daysWithMeetingsCount = weekDays.filter((w) => w.has).length;
  const currentMonthYear = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <section className="page" id="p-admin-meetings">
      {/* Toast */}
      {toastMsg && (
        <div
          style={{
            position: "fixed",
            bottom: "30px",
            right: "30px",
            background: "#111827",
            color: "#ffffff",
            padding: "10px 18px",
            borderRadius: "10px",
            fontSize: "13px",
            fontWeight: 500,
            zIndex: 9999,
            boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Page Header */}
      <div className="phead">
        <div className="reveal" style={{ "--d": 80 } as React.CSSProperties}>
          <div className="titlerow">
            <h1 className="ptitle">Meeting Governance &amp; AE Host Management</h1>
            <span className="badge green" id="meetCount">
              {upcomingCount} Scheduled Calls
            </span>
          </div>
          <p className="psub">
            Oversee all scheduled client discovery calls, reassign Account Executive hosts, and manage calendar pipelines.
          </p>
        </div>

        <button
          className="btn btn-ink reveal"
          style={{ "--d": 160 } as React.CSSProperties}
          type="button"
          onClick={() => setScheduleModalOpen(true)}
        >
          <Icon name="cal" />
          Schedule Client Meeting
        </button>
      </div>

      {/* 4 KPIs */}
      <div className="kpis">
        <div className="kpi reveal" style={{ "--d": 100 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="cal" />
          </div>
          <small>Upcoming</small>
          <b>{upcomingCount}</b>
          <em>Scheduled calls</em>
        </div>

        <div className="kpi g reveal" style={{ "--d": 180 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="bolt" />
          </div>
          <small>Completed</small>
          <b>{completedCount}</b>
          <em>Held with prospects</em>
        </div>

        <div className="kpi b reveal" style={{ "--d": 260 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="video" />
          </div>
          <small>Minutes Booked</small>
          <b>{totalMins}</b>
          <em>On company calendar</em>
        </div>

        <div className="kpi k reveal" style={{ "--d": 340 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="users" />
          </div>
          <small>Total Sessions</small>
          <b>{meetings.length}</b>
          <em>All statuses</em>
        </div>
      </div>

      {/* Calendar Week Strip */}
      <div className="week card reveal" id="weekstrip" style={{ "--d": 200 } as React.CSSProperties}>
        <div className="wk-h">
          <h3>{currentMonthYear}</h3>
          <span id="wkc">
            {daysWithMeetingsCount} {daysWithMeetingsCount === 1 ? "day" : "days"} with meetings
          </span>
        </div>
        <div className="wk-g">
          {weekDays.map((d, i) => (
            <div
              key={i}
              className={`wd ${d.has ? "has" : ""} ${d.isToday ? "today" : ""}`}
            >
              <small>{d.dayName}</small>
              <b>{d.dayNum}</b>
              <i>{d.has ? "booked" : ""}</i>
            </div>
          ))}
        </div>
      </div>

      {/* Meetings Pipeline Filter Chips */}
      <div className="pipe reveal" style={{ "--d": 220 } as React.CSSProperties}>
        <h3>Meetings Pipeline Governance</h3>
        <div className="chips" id="mchips">
          {(["all", "Scheduled", "Completed", "Rescheduled", "No-Show"] as const).map((f) => (
            <button
              key={f}
              type="button"
              className={`chip ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All Meetings" : f}
            </button>
          ))}
        </div>
      </div>

      {/* Meeting Cards List */}
      <div id="meetlist">
        {filteredMeetings.length > 0 ? (
          filteredMeetings.map((m, i) => {
            const formattedDate = new Date(m.date + "T00:00").toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
            });

            return (
              <article
                key={m.id}
                className="meet reveal"
                style={{ "--d": 300 + i * 100 } as React.CSSProperties}
              >
                <div className={`mdate ${m.tcls === "green" ? "g" : "b"}`}>
                  <small>{formattedDate}</small>
                  <b>{m.time}</b>
                  <span>{m.dur} min</span>
                </div>

                <div className="mbody">
                  <div className="mtags">
                    <span className={`tag ${m.tcls}`}>{m.type}</span>
                    <span className={`tag st ${statusCls[m.status] || "blue"}`}>{m.status}</span>
                  </div>
                  <h4>{m.title}</h4>
                  <div className="mmeta">
                    <div>
                      <small>Company</small>
                      <b>{m.company}</b>
                    </div>
                    <div>
                      <small>Contact</small>
                      <b>{m.contact}</b>
                      {m.email && <span>{m.email}</span>}
                    </div>
                    <div>
                      <small>Assigned Host AE</small>
                      <select
                        value={m.host}
                        onChange={(e) => handleReassignHost(m.id, e.target.value)}
                        style={{
                          fontSize: "12px",
                          fontWeight: 600,
                          padding: "3px 6px",
                          borderRadius: "6px",
                          border: "1px solid var(--border-color, #ccc)",
                          background: "var(--card-bg, #fff)",
                          color: "inherit",
                          marginTop: "2px",
                        }}
                      >
                        <option value="Senior Account Executive">Senior Account Executive</option>
                        <option value="Sales Director">Sales Director</option>
                        <option value="Enterprise Solutions Lead">Enterprise Solutions Lead</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mactions">
                  <button
                    className="btn btn-outline btn-sm"
                    type="button"
                    style={{ color: "#10b981" }}
                    onClick={() => handleUpdateStatus(m.id, "Completed")}
                    title="Mark as Completed"
                  >
                    Completed
                  </button>
                  <button
                    className="btn btn-outline btn-sm"
                    type="button"
                    style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.3)" }}
                    onClick={() => handleDeleteMeeting(m.id)}
                    title="Cancel and remove meeting"
                  >
                    <Icon name="trash" />
                  </button>
                </div>
              </article>
            );
          })
        ) : (
          <div className="nomeet">
            {loading ? "Loading meetings from database…" : `No ${filter === "all" ? "" : `${filter.toLowerCase()} `}meetings found.`}
          </div>
        )}
      </div>

      {/* Schedule Meeting Modal */}
      {scheduleModalOpen && (
        <div className="modal-wrap open" onClick={() => setScheduleModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-h">
              <div>
                <h3>Schedule Client Meeting</h3>
                <p>Register client session and assign to an Account Executive.</p>
              </div>
              <button
                className="round"
                type="button"
                aria-label="Close"
                onClick={() => setScheduleModalOpen(false)}
              >
                <Icon name="x" />
              </button>
            </div>

            <form className="form" onSubmit={handleBookMeeting}>
              <div className="full">
                <label>Company *</label>
                <input
                  className="inp"
                  value={formCompany}
                  onChange={(e) => setFormCompany(e.target.value)}
                  required
                  placeholder="e.g. Zenith Pharma Laboratories"
                />
              </div>

              <div>
                <label>Contact Name *</label>
                <input
                  className="inp"
                  value={formContact}
                  onChange={(e) => setFormContact(e.target.value)}
                  required
                  placeholder="Contact person"
                />
              </div>

              <div>
                <label>Meeting Type</label>
                <CustomDropdown
                  variant="inp"
                  value={formType}
                  onChange={setFormType}
                  options={[
                    "15-Min Discovery",
                    "Product Demo",
                    "Proposal Review",
                  ]}
                />
              </div>

              <div>
                <label>Date</label>
                <input
                  className="inp"
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <label>Time</label>
                <input
                  className="inp"
                  type="time"
                  value={formTime}
                  onChange={(e) => setFormTime(e.target.value)}
                  required
                />
              </div>

              <div>
                <label>Duration</label>
                <CustomDropdown
                  variant="inp"
                  value={formDur}
                  onChange={(val) => setFormDur(Number(val))}
                  options={[
                    { value: 15, label: "15 min" },
                    { value: 20, label: "20 min" },
                    { value: 30, label: "30 min" },
                    { value: 45, label: "45 min" },
                  ]}
                />
              </div>

              <div>
                <label>Assigned Host AE</label>
                <CustomDropdown
                  variant="inp"
                  value={formHost}
                  onChange={setFormHost}
                  options={[
                    "Senior Account Executive",
                    "Sales Director",
                    "Enterprise Solutions Lead",
                  ]}
                />
              </div>

              <div className="full foot">
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() => setScheduleModalOpen(false)}
                >
                  Cancel
                </button>
                <button className="btn btn-green" type="submit">
                  <Icon name="cal" />
                  Book Meeting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
