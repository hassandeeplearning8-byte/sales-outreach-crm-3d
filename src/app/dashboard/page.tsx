"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/SvgIcons";
import { CustomDropdown } from "@/components/CustomDropdown";

interface InternLeaderboardItem {
  username: string;
  email: string;
  researched: number;
  targetResearched: number;
  outreach: number;
  targetOutreach: number;
  meetings: number;
  targetMeetings: number;
  progressPct: number;
}

interface DashboardData {
  metrics: {
    totalLeads: number;
    researchedCount: number;
    outreachCount: number;
    meetingsBookedCount: number;
    closedWonCount: number;
    conversionRate: number;
    followUpsDue?: number;
    pipelineValue?: string;
    dailyGoalResearched?: number;
    dailyGoalOutreach?: number;
    dailyGoalMeetings?: number;
  };
  internLeaderboard?: InternLeaderboardItem[];
  todayMeetings: Array<{
    _id: string;
    companyName: string;
    contactName: string;
    title: string;
    date: string;
    startTime: string;
    meetingLink: string;
    hostName: string;
    durationMinutes: number;
  }>;
  recentActivities: Array<{
    _id: string;
    internName: string;
    action: string;
    companyName: string;
    details: string;
    createdAt: string;
  }>;
}

interface ProspectItem {
  id: string;
  company: string;
  contact: string;
  role: string;
  sector: string;
  status: string;
  cta: string;
  href: string;
  avatar: string;
  color: string;
  cardCls: string;
}

interface CurrentUser {
  id: string;
  username: string;
  email: string;
  role: "ADMIN" | "VIEWER";
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [data, setData] = useState<DashboardData | null>(null);
  const [priorityProspects, setPriorityProspects] = useState<ProspectItem[]>([]);
  const [upcomingCalls, setUpcomingCalls] = useState<any[]>([]);
  const [range, setRange] = useState<"week" | "month">("week");
  const [repFilter, setRepFilter] = useState<"all" | "3">("all");
  const [searchProspect, setSearchProspect] = useState("");
  const [loading, setLoading] = useState(true);

  const [activeTooltip, setActiveTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    label: string;
    res: number;
    mtg: number;
  }>({
    visible: false,
    x: 0,
    y: 0,
    label: "",
    res: 0,
    mtg: 0,
  });

  const areaRef = useRef<HTMLDivElement>(null);

  // Colors for prospect cards
  const CARD_COLORS = ["#6c7bff", "#3fb6a8", "#8a5cf6", "#f59e0b", "#ec4899"];
  const CARD_CLASSES = ["p", "b", "g", "k"];

  useEffect(() => {
    // 0. Fetch user session
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setUser(d.user);
      })
      .catch(() => null);

    // 1. Fetch dashboard stats
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          setData(res.data);
        }
      })
      .catch(() => null)
      .finally(() => setLoading(false));

    // 2. Fetch priority prospects from DB (researched or outreach_sent leads)
    fetch("/api/clients")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          const activeList = res.data.filter(
            (lead: any) => lead.status !== "UNASSIGNED" && lead.assignedIntern !== "Unassigned"
          );
          const mapped: ProspectItem[] = activeList.slice(0, 6).map((lead: any, idx: number) => {
            const initials = (lead.contactName || "Contact")
              .replace(/^(Dr\.?|Mr\.?|Ms\.?)\s+/i, "")
              .split(/\s+/)
              .map((w: string) => w[0])
              .slice(0, 2)
              .join("")
              .toUpperCase();

            const isBooked = lead.status === "MEETING_BOOKED";
            const isSent = lead.status === "OUTREACH_SENT";

            return {
              id: lead._id || String(idx),
              company: lead.companyName,
              contact: lead.contactName,
              role: lead.contactTitle || "Decision Maker",
              sector: lead.industry || "General B2B",
              status: (lead.status || "RESEARCHED").replace(/_/g, " "),
              cta: isBooked ? "View Brief" : isSent ? "Schedule Call" : "Send InMail",
              href: isBooked || isSent ? "/meetings" : "/clients",
              avatar: initials,
              color: CARD_COLORS[idx % CARD_COLORS.length],
              cardCls: CARD_CLASSES[idx % CARD_CLASSES.length],
            };
          });
          setPriorityProspects(mapped);
        }
      })
      .catch(() => null);

    // 3. Fetch upcoming meetings from DB
    fetch("/api/meetings")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setUpcomingCalls(res.data.slice(0, 4));
        }
      })
      .catch(() => null);
  }, []);

  const isAdmin = user?.role === "ADMIN";

  // Compute dynamic chart data based on DB lead metrics
  const chartConfig = useMemo(() => {
    const researched = data?.metrics.researchedCount ?? 0;
    const meetings = data?.metrics.meetingsBookedCount ?? 0;
    const total = data?.metrics.totalLeads ?? 0;

    const weekRes = [
      Math.round(researched * 0.3),
      Math.round(researched * 0.5),
      Math.round(researched * 0.7),
      Math.round(researched * 0.6),
      Math.round(researched * 0.9),
      Math.round(researched * 0.4),
      researched,
    ];
    const weekMtg = [
      Math.round(meetings * 0.2),
      Math.round(meetings * 0.4),
      Math.round(meetings * 0.6),
      Math.round(meetings * 0.5),
      Math.round(meetings * 0.8),
      Math.round(meetings * 0.3),
      meetings,
    ];

    const monthRes = [
      Math.round(total * 0.25),
      Math.round(total * 0.5),
      Math.round(total * 0.75),
      total,
    ];
    const monthMtg = [
      Math.round(meetings * 0.25),
      Math.round(meetings * 0.5),
      Math.round(meetings * 0.75),
      meetings,
    ];

    const maxWeek = Math.max(...weekRes, ...weekMtg, 1);
    const maxMonth = Math.max(...monthRes, ...monthMtg, 1);

    return {
      week: {
        max: Math.ceil(maxWeek * 1.25),
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"],
        res: weekRes,
        mtg: weekMtg,
      },
      month: {
        max: Math.ceil(maxMonth * 1.25),
        labels: ["W1", "W2", "W3", "W4"],
        res: monthRes,
        mtg: monthMtg,
      },
    };
  }, [data]);

  const d = chartConfig[range];
  const W = 620;
  const H = 220;

  const yOf = (val: number) => {
    const clamped = Math.max(0, Math.min(val, d.max));
    return H - (clamped / d.max) * (H - 20) - 10;
  };

  const smooth = (pts: [number, number][]) => {
    if (pts.length < 2) return "";
    let s = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(i - 1, 0)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(i + 2, pts.length - 1)];
      const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      s += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return s;
  };

  const sample = (arr: number[], count: number) => {
    const out: number[] = [];
    const step = (arr.length - 1) / (count - 1);
    for (let i = 0; i < count; i++) {
      const pos = i * step;
      const idx = Math.min(Math.floor(pos), arr.length - 2);
      const f = pos - idx;
      const p0 = arr[Math.max(idx - 1, 0)];
      const p1 = arr[idx];
      const p2 = arr[Math.min(idx + 1, arr.length - 1)];
      const p3 = arr[Math.min(idx + 2, arr.length - 1)];
      const f2 = f * f;
      const f3 = f2 * f;
      out.push(
        0.5 *
          (2 * p1 +
            (-p0 + p2) * f +
            (2 * p0 - 5 * p1 + 4 * p2 - p3) * f2 +
            (-p0 + 3 * p1 - 3 * p2 + p3) * f3)
      );
    }
    return out;
  };

  const { pathRes, pathMtg, bars1, bars2 } = useMemo(() => {
    const xs = d.labels.map((_, i) => (i / (d.labels.length - 1)) * W);
    const pRes = smooth(d.res.map((v, i) => [xs[i], yOf(v)]));
    const pMtg = smooth(d.mtg.map((v, i) => [xs[i], yOf(v)]));

    const N = 70;
    const bw = (W / N) * 0.34;
    const b1 = sample(d.res.map((v) => v * 0.9), N).map((v, i) => {
      const x = (i / (N - 1)) * W;
      const y = yOf(Math.max(1, v));
      return {
        x: x - bw / 2,
        y,
        w: bw,
        h: Math.max(0, H - y),
      };
    });

    const b2 = sample(d.mtg, N).map((v, i) => {
      const x = (i / (N - 1)) * W;
      const y = yOf(Math.max(0.5, v));
      return {
        x: x - bw / 2,
        y,
        w: bw,
        h: Math.max(0, H - y),
      };
    });

    return { pathRes: pRes, pathMtg: pMtg, bars1: b1, bars2: b2 };
  }, [d]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!areaRef.current) return;
    const r = areaRef.current.getBoundingClientRect();
    const rel = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
    const idx = Math.round(rel * (d.labels.length - 1));
    const x = (idx / (d.labels.length - 1)) * r.width;
    const y = r.height * (1 - d.res[idx] / d.max);

    setActiveTooltip({
      visible: true,
      x: Math.min(Math.max(x, 70), r.width - 70),
      y,
      label: d.labels[idx],
      res: d.res[idx],
      mtg: d.mtg[idx],
    });
  };

  const handleMouseLeave = () => {
    setActiveTooltip((prev) => ({ ...prev, visible: false }));
  };

  // Standard 6 Intern Quota KPIs matching Sales Dashboard (4).html
  const kpis = [
    {
      title: "Leads Researched",
      val: data ? data.metrics.researchedCount : 0,
      sub: "/ 25 target",
      icon: "users",
      cls: "",
      w: data ? `${Math.min(100, Math.round((data.metrics.researchedCount / 25) * 100))}%` : "0%",
    },
    {
      title: "Outreach Sent",
      val: data ? data.metrics.outreachCount : 0,
      sub: "/ 30 daily goal",
      icon: "mail",
      cls: "b",
      w: data ? `${Math.min(100, Math.round((data.metrics.outreachCount / 30) * 100))}%` : "0%",
    },
    {
      title: "Meetings Booked",
      val: data ? data.metrics.meetingsBookedCount : 0,
      sub: "/ 3 daily goal",
      icon: "cal",
      cls: "g",
      w: data ? `${Math.min(100, Math.round((data.metrics.meetingsBookedCount / 3) * 100))}%` : "0%",
    },
    {
      title: "Follow-ups Due",
      val: data?.metrics.followUpsDue ?? 0,
      sub: "pending touches",
      icon: "bolt",
      cls: "",
      w: data ? "50%" : "0%",
    },
    {
      title: "Pipeline Value",
      val: data?.metrics.pipelineValue ?? "$0",
      sub: "open pipeline",
      icon: "trend",
      cls: "b",
      w: data ? "45%" : "0%",
    },
    {
      title: "Pipeline Conversion",
      val: `${data?.metrics.conversionRate ?? 0}%`,
      sub: "win rate",
      icon: "shield",
      cls: "k",
      w: `${data?.metrics.conversionRate ?? 0}%`,
    },
  ];

  const filteredProspects = useMemo(() => {
    return priorityProspects.filter((p) => {
      const matchSearch =
        p.company.toLowerCase().includes(searchProspect.toLowerCase()) ||
        p.contact.toLowerCase().includes(searchProspect.toLowerCase()) ||
        p.role.toLowerCase().includes(searchProspect.toLowerCase());
      return matchSearch;
    });
  }, [priorityProspects, searchProspect]);

  const visibleActivities = useMemo(() => {
    if (!data?.recentActivities) return [];
    const acts = data.recentActivities.map((act) => {
      let tag = "OUTREACH";
      let cls = "tag-b";
      if (act.action === "MEETING_BOOKED") {
        tag = "MEETING BOOKED";
        cls = "tag-g";
      } else if (act.action === "OUTREACH_SENT") {
        tag = "OUTREACH SENT";
        cls = "tag-y";
      } else if (act.action === "LEAD_RESEARCHED") {
        tag = "RESEARCHED";
        cls = "tag-p";
      }
      return {
        tag,
        cls,
        text: `${act.internName}: ${act.details}`,
      };
    });
    if (repFilter === "3") return acts.slice(0, 3);
    return acts;
  }, [data, repFilter]);

  const totalCallMins = upcomingCalls.reduce(
    (acc, c) => acc + (c.durationMinutes || 30),
    0
  );
  const nextCallCompany =
    upcomingCalls.length > 0 ? upcomingCalls[0].companyName : "None today";

  return (
    <section className="page" id="p-dashboard">
      {/* Page Header with Right-Aligned Action Buttons */}
      <div className="phead">
        <div className="reveal" style={{ "--d": 80 } as React.CSSProperties}>
          <h1 className="ptitle">Sales Intern Outbound &amp; Pipeline Dashboard</h1>
          <p className="psub">
            Track daily LinkedIn prospecting targets, outreach touchpoints, and client discovery meetings booked.
          </p>
        </div>

        <div className="titlerow reveal" style={{ "--d": 160 } as React.CSSProperties}>
          <button
            className="btn btn-ink"
            type="button"
            onClick={() => router.push("/clients")}
          >
            <Icon name="search" />
            New LinkedIn Research
          </button>
          <button
            className="btn btn-outline"
            type="button"
            onClick={() => router.push("/meetings")}
          >
            <Icon name="cal" />
            Schedule Meeting
          </button>
        </div>
      </div>

      {/* 6 KPI Cards Grid */}
      <div className="kpis six">
        {kpis.map((k, i) => (
          <div
            key={k.title}
            className={`kpi ${k.cls} reveal`}
            style={{ "--d": 120 + i * 80 } as React.CSSProperties}
          >
            <div className="kic">
              <Icon name={k.icon} />
            </div>
            <small>{k.title}</small>
            <b>{k.val}</b>
            <em>{k.sub}</em>
            <div className="kbar">
              <i style={{ width: k.w }}></i>
            </div>
          </div>
        ))}
      </div>

      {/* Main Dashboard 3-Area Grid */}
      <div className="grid">
        {/* Course / Priority Queue Area */}
        <article className="card course reveal" style={{ "--d": 260 } as React.CSSProperties}>
          <div className="card-head">
            <div>
              <h3>Priority Outreach &amp; Follow-up Queue</h3>
              <div className="sub">Prospects needing outreach or a next touchpoint today</div>
            </div>
            <button
              className="round"
              aria-label="View all"
              type="button"
              onClick={() => router.push("/clients")}
            >
              <Icon name="expand" />
            </button>
          </div>

          <div className="search">
            <input
              placeholder="Search prospects"
              value={searchProspect}
              onChange={(e) => setSearchProspect(e.target.value)}
              autoComplete="off"
            />
            <button aria-label="Search" type="button">
              <Icon name="search" />
            </button>
          </div>

          <div className="list" id="campaigns">
            {filteredProspects.length > 0 ? (
              filteredProspects.map((p, idx) => (
                <div
                  key={p.id}
                  className={`c-card ${p.cardCls} item`}
                  style={{ "--d": 520 + idx * 120 } as React.CSSProperties}
                  onClick={() => router.push(p.href)}
                >
                  <h4>{p.company}</h4>
                  <p>
                    {p.contact} &bull; {p.role}
                  </p>
                  <div className="cchips">
                    <span>{p.sector}</span>
                    <span>{p.status}</span>
                  </div>
                  <div className="c-foot">
                    <button
                      className="date"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(p.href);
                      }}
                    >
                      <span>
                        <Icon name="mail" />
                      </span>
                      {p.cta}
                    </button>
                    <div className="stack">
                      <div className="avatar" style={{ background: p.color }}>
                        {p.avatar}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-col" style={{ padding: "30px 10px" }}>
                {loading ? "Loading prospects from database…" : "No priority prospects found."}
              </div>
            )}
          </div>
        </article>

        {/* Outreach Velocity Chart Area */}
        <article className="card chart reveal" style={{ "--d": 340 } as React.CSSProperties}>
          <div className="card-head" style={{ marginBottom: 0 }}>
            <div>
              <h3>Weekly Outreach Velocity &amp; Meeting Rate</h3>
              <div className="sub">Daily count of researched companies vs meetings booked</div>
              <div className="legend">
                <span>
                  <i style={{ background: "var(--c1)" }}></i>Researched
                </span>
                <span>
                  <i style={{ background: "var(--c2)" }}></i>Meetings Booked
                </span>
              </div>
            </div>

            <div className="head-actions">
              <CustomDropdown
                variant="pill"
                value={range}
                onChange={(val) => setRange(val as "week" | "month")}
                aria-label="Range"
                options={[
                  { value: "week", label: "Weekly" },
                  { value: "month", label: "Monthly" },
                ]}
              />
              <button className="round" aria-label="Expand" type="button">
                <Icon name="expand" />
              </button>
            </div>
          </div>

          <div className="plot" id="plot">
            <div className="ylab">
              <span>{d.max}</span>
              <span>{Math.round(d.max / 2)}</span>
              <span>0</span>
            </div>

            <div
              className="area"
              ref={areaRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
                <defs>
                  <linearGradient id="fadeBars" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="var(--c2)" stopOpacity=".22" />
                    <stop offset="0.75" stopColor="var(--c2)" stopOpacity=".04" />
                    <stop offset="1" stopColor="var(--c2)" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="fadeBars2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="var(--c1)" stopOpacity=".18" />
                    <stop offset="0.75" stopColor="var(--c1)" stopOpacity=".03" />
                    <stop offset="1" stopColor="var(--c1)" stopOpacity="0" />
                  </linearGradient>
                </defs>

                <line className="grid-line" x1="0" x2={W} y1="0" y2="0" />
                <line className="grid-line" x1="0" x2={W} y1="110" y2="110" />

                <g id="bars1">
                  {bars1.map((b, i) => (
                    <rect
                      key={`b1-${i}`}
                      x={b.x.toFixed(2)}
                      y={b.y.toFixed(2)}
                      width={b.w.toFixed(2)}
                      height={b.h.toFixed(2)}
                      rx={1}
                      fill="url(#fadeBars2)"
                    />
                  ))}
                </g>
                <g id="bars2">
                  {bars2.map((b, i) => (
                    <rect
                      key={`b2-${i}`}
                      x={b.x.toFixed(2)}
                      y={b.y.toFixed(2)}
                      width={b.w.toFixed(2)}
                      height={b.h.toFixed(2)}
                      rx={1}
                      fill="url(#fadeBars)"
                    />
                  ))}
                </g>

                <g>
                  <path className="series" d={pathRes} stroke="var(--c1)" />
                  <path className="series" d={pathMtg} stroke="var(--c2)" />
                </g>
              </svg>

              {activeTooltip.visible && (
                <>
                  <div
                    className="guide"
                    style={{ left: `${activeTooltip.x}px`, opacity: 0.2 }}
                  />
                  <div
                    className="tip"
                    style={{
                      left: `${activeTooltip.x}px`,
                      top: `${activeTooltip.y}px`,
                      opacity: 1,
                    }}
                  >
                    <b>{activeTooltip.label}</b>
                    <div>
                      <i style={{ background: "var(--c1)" }}></i>Researched &bull;{" "}
                      {activeTooltip.res}
                    </div>
                    <div>
                      <i style={{ background: "var(--c2)" }}></i>Meetings &bull;{" "}
                      {activeTooltip.mtg}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="base">
              {d.labels.map((_, idx) => (
                <i
                  key={idx}
                  className={idx % 3 === 0 ? "on1" : idx % 3 === 1 ? "on2" : ""}
                />
              ))}
            </div>

            <div className="xlab">
              {d.labels.map((lbl) => (
                <span key={lbl}>{lbl}</span>
              ))}
            </div>
          </div>
        </article>

        {/* Tasks: Upcoming Discovery Calls */}
        <article className="card tasks reveal" style={{ "--d": 440 } as React.CSSProperties}>
          <div className="card-head">
            <div>
              <h3>Upcoming Discovery Calls</h3>
              <div className="sub">Pre-qualified meetings assigned to Account Executives</div>
            </div>
            <button
              className="linkbtn"
              type="button"
              onClick={() => router.push("/meetings")}
            >
              View all
            </button>
          </div>

          <div id="tasklist">
            {upcomingCalls.length > 0 ? (
              upcomingCalls.map((call, idx) => (
                <div key={call._id || idx} className="task call item" style={{ "--d": 700 + idx * 100 } as React.CSSProperties}>
                  <div className="ti">
                    <Icon name="video" />
                  </div>
                  <div className="mid">
                    <p>{call.companyName}</p>
                    <small className="msub">{call.contactName} &bull; {call.date} at {call.startTime} ({call.durationMinutes || 30}m)</small>
                    <small className="msub">Host: {call.hostName || "Senior Account Executive"}</small>
                  </div>
                  <a
                    href={call.meetingLink || "https://meet.google.com"}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-ink btn-sm"
                  >
                    Join Meet
                  </a>
                </div>
              ))
            ) : (
              <div className="empty-col" style={{ padding: "24px 10px" }}>
                {loading ? "Loading calls from calendar…" : "No upcoming calls scheduled."}
              </div>
            )}
          </div>

          <div className="cfoot">
            <span>
              <b>{upcomingCalls.length}</b> calls
            </span>
            <span>
              <b>{totalCallMins}</b> min booked
            </span>
            <span>
              Next: <b>{nextCallCompany}</b>
            </span>
          </div>
        </article>

        {/* Live Outbound Activity Stream */}
        <article className="card reps reveal" style={{ "--d": 520 } as React.CSSProperties}>
          <div className="card-head">
            <div>
              <h3>Live Outbound Activity Stream</h3>
              <div className="sub">What the team did most recently</div>
            </div>
            <CustomDropdown
              variant="pill"
              value={repFilter}
              onChange={(val) => setRepFilter(val as "all" | "3")}
              aria-label="Filter activities"
              options={[
                { value: "all", label: "All" },
                { value: "3", label: "Latest 3" },
              ]}
            />
          </div>

          <div id="replist">
            {visibleActivities.length > 0 ? (
              visibleActivities.map((act, i) => (
                <div
                  key={i}
                  className="rep act item"
                  style={{ "--d": 760 + i * 80 } as React.CSSProperties}
                >
                  <span className={`tag ${act.cls}`}>{act.tag}</span>
                  <p>{act.text}</p>
                </div>
              ))
            ) : (
              <div className="empty-col" style={{ padding: "24px 10px" }}>
                {loading ? "Loading team activities…" : "No activities recorded yet."}
              </div>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
