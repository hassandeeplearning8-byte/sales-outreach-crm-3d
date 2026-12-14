"use client";

import React, { useState, useEffect, Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/SvgIcons";
import { CustomDropdown } from "@/components/CustomDropdown";

interface MeetingItem {
  id: string;
  date: string;
  time: string;
  dur: number;
  type: string;
  tcls: "green" | "blue" | "amber";
  status: "Scheduled" | "Completed" | "Rescheduled" | "No-Show";
  title: string;
  company: string;
  contact: string;
  email?: string;
  host: string;
  hostRole: string;
  meetingLink?: string;
  prepBrief?: {
    painPoints?: string[];
    pitchAngle?: string;
    recommendedProduct?: string;
    talkingPoints?: string[];
  };
}

const statusCls: Record<string, string> = {
  Scheduled: "green",
  Completed: "blue",
  Rescheduled: "amber",
  "No-Show": "red",
};

function MeetingsMain() {
  const searchParams = useSearchParams();
  const [meetings, setMeetings] = useState<MeetingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modals
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [activePrepMeeting, setActivePrepMeeting] = useState<MeetingItem | null>(null);

  // Form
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
            prepBrief: m.prepBrief,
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

  useEffect(() => {
    const qCompany = searchParams.get("company");
    const qContact = searchParams.get("contact");
    const qProduct = searchParams.get("product");

    if (qCompany || qContact || qProduct) {
      if (qCompany) setFormCompany(qCompany);
      if (qContact) setFormContact(qContact);
      if (qProduct) setFormType("Product Demo");
      setScheduleModalOpen(true);
    }
  }, [searchParams]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleBookMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCompany.trim() || !formContact.trim()) return;

    const isDemo = formType === "Product Demo";
    const optimisticId = `meet-${Date.now()}`;
    const newMeeting: MeetingItem = {
      id: optimisticId,
      date: formDate,
      time: formTime,
      dur: Number(formDur),
      type: formType,
      tcls: isDemo ? "green" : "blue",
      status: "Scheduled",
      title: `${formType}: ${formCompany}`,
      company: formCompany.trim(),
      contact: formContact.trim(),
      host: formHost,
      hostRole: formHost === "Sales Director" ? "Growth Lead" : "Enterprise Solutions Lead",
      meetingLink: "https://meet.google.com/new-demo",
    };

    setMeetings((prev) => [newMeeting, ...prev]);
    setScheduleModalOpen(false);
    showToast(`Meeting booked with ${formCompany}`);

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

      if (res.success && res.data) {
        setMeetings((prev) =>
          prev.map((m) => (m.id === optimisticId ? { ...m, id: res.data._id } : m))
        );
      }
    } catch {
      // Optimistic state preserved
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

  // Exact 7-day Monday-to-Sunday week strip from Sales Dashboard (4).html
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
      const has = meetings.some((m) => m.date === iso && m.status !== "No-Show");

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
    <section className="page" id="p-meetings">
      {/* Page Header */}
      <div className="phead">
        <div className="reveal" style={{ "--d": 80 } as React.CSSProperties}>
          <div className="titlerow">
            <h1 className="ptitle">Meeting Booking &amp; Calendar Center</h1>
            <span className="badge green" id="meetCount">
              {upcomingCount} Upcoming Meetings
            </span>
          </div>
          <p className="psub">
            Book discovery calls and product demos with researched prospects. Automatically syncs
            client pain points into meeting briefs for the assigned host.
          </p>
        </div>

        <button
          className="btn btn-ink reveal"
          style={{ "--d": 160 } as React.CSSProperties}
          id="schedBtn"
          type="button"
          onClick={() => setScheduleModalOpen(true)}
        >
          <Icon name="cal" />
          Schedule Client Meeting
        </button>
      </div>

      {/* 4 KPIs */}
      <div className="kpis" id="meetKpis">
        <div className="kpi reveal" style={{ "--d": 120 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="cal" />
          </div>
          <small>Upcoming</small>
          <b>{upcomingCount}</b>
          <em>Scheduled calls</em>
        </div>

        <div className="kpi g reveal" style={{ "--d": 210 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="bolt" />
          </div>
          <small>Completed</small>
          <b>{completedCount}</b>
          <em>Held with prospects</em>
        </div>

        <div className="kpi b reveal" style={{ "--d": 300 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="video" />
          </div>
          <small>Minutes booked</small>
          <b>{totalMins}</b>
          <em>On the calendar</em>
        </div>

        <div className="kpi k reveal" style={{ "--d": 390 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="users" />
          </div>
          <small>Total meetings</small>
          <b>{meetings.length}</b>
          <em>All statuses</em>
        </div>
      </div>

      {/* Calendar Week Strip - Exact markup from Sales Dashboard (4).html */}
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

      {/* Meetings Pipeline Section - Exact markup from Sales Dashboard (4).html */}
      <div className="pipe reveal" style={{ "--d": 220 } as React.CSSProperties}>
        <h3>Meetings Pipeline</h3>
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
                style={{ "--d": 320 + i * 120 } as React.CSSProperties}
              >
                <div className={`mdate ${m.tcls === "green" ? "g" : m.tcls === "blue" ? "b" : ""}`}>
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
                      <small>Host</small>
                      <b>{m.host}</b>
                      <span>{m.hostRole}</span>
                    </div>
                  </div>
                </div>

                <div className="mactions">
                  <button
                    className="btn btn-outline"
                    type="button"
                    onClick={() => setActivePrepMeeting(m)}
                  >
                    <Icon name="file" />
                    Prep brief
                  </button>
                  <a
                    href={m.meetingLink || "https://meet.google.com"}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-ink"
                    onClick={() => showToast("Opening Google Meet…")}
                  >
                    <Icon name="video" />
                    Join Meet
                  </a>
                </div>
              </article>
            );
          })
        ) : (
          <div className="nomeet">
            {loading ? "Loading meetings from database…" : `No ${filter === "all" ? "" : `${filter.toLowerCase()} `}meetings yet.`}
          </div>
        )}
      </div>

      {/* Prep Brief Modal */}
      {activePrepMeeting && (
        <div className="modal-wrap open" onClick={() => setActivePrepMeeting(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-h">
              <div>
                <h3>Prep Brief &bull; {activePrepMeeting.company}</h3>
                <p>
                  {activePrepMeeting.type} &bull; {activePrepMeeting.date} at {activePrepMeeting.time}
                </p>
              </div>
              <button
                className="round"
                type="button"
                aria-label="Close"
                onClick={() => setActivePrepMeeting(null)}
              >
                <Icon name="x" />
              </button>
            </div>

            <div className="kv">
              <div>
                <small>Contact</small>
                <b>{activePrepMeeting.contact}</b>
              </div>
              <div>
                <small>Assigned host</small>
                <b>{activePrepMeeting.host}</b>
              </div>
            </div>

            <div className="sec">
              <h6>Client pain points &amp; research</h6>
              <ul>
                {activePrepMeeting.prepBrief?.painPoints && activePrepMeeting.prepBrief.painPoints.length > 0 ? (
                  activePrepMeeting.prepBrief.painPoints.map((pnt, idx) => <li key={idx}>{pnt}</li>)
                ) : (
                  <>
                    <li>Researched on LinkedIn with organizational growth indicators</li>
                    <li>Operational or manual bottleneck requiring automation</li>
                    <li>Decision maker evaluating verified ROI &amp; pilot rollout</li>
                  </>
                )}
              </ul>
            </div>

            <div className="sec">
              <h6>Suggested call agenda</h6>
              <ul>
                <li>Confirm quarterly goals and current outbound / ops process (5 min)</li>
                <li>Live demonstration of AI agent tailored to their pain points (10 min)</li>
                <li>Walk through Starter vs Growth pricing tiers and agree on pilot next step (5 min)</li>
              </ul>
            </div>

            <div className="foot">
              <button
                className="btn btn-outline"
                type="button"
                onClick={() => setActivePrepMeeting(null)}
              >
                Close
              </button>
              <a
                href={activePrepMeeting.meetingLink || "https://meet.google.com"}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ink"
              >
                <Icon name="video" />
                Join Google Meet
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Meeting Modal */}
      {scheduleModalOpen && (
        <div className="modal-wrap open" onClick={() => setScheduleModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-h">
              <div>
                <h3>Schedule Client Meeting</h3>
                <p>Pain points from the prospect dossier sync into the prep brief.</p>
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
                <label>Company</label>
                <input
                  className="inp"
                  value={formCompany}
                  onChange={(e) => setFormCompany(e.target.value)}
                  required
                  placeholder="e.g. Zenith Pharma Laboratories"
                />
              </div>

              <div>
                <label>Contact name</label>
                <input
                  className="inp"
                  value={formContact}
                  onChange={(e) => setFormContact(e.target.value)}
                  required
                  placeholder="Contact person"
                />
              </div>

              <div>
                <label>Meeting type</label>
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
                <label>Duration (minutes)</label>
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
                <label>Assigned host</label>
                <CustomDropdown
                  variant="inp"
                  value={formHost}
                  onChange={setFormHost}
                  options={[
                    "Senior Account Executive",
                    "Sales Director",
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

      {/* Toast */}
      {toastMsg && <div className="toast show">{toastMsg}</div>}
    </section>
  );
}

export default function MeetingsPage() {
  return (
    <Suspense fallback={<div className="card empty">Loading meetings...</div>}>
      <MeetingsMain />
    </Suspense>
  );
}
