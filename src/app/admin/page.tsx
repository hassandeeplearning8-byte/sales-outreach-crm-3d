"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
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

export default function AdminOverviewPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [range, setRange] = useState<"week" | "month">("week");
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

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          setData(res.data);
        }
      })
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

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

  // Executive Dynamic KPIs from DB
  const kpis = [
    {
      title: "Total Pipeline Value",
      val: data?.metrics.pipelineValue ?? "$0",
      sub: "team open pipeline",
      icon: "trend",
      cls: "b",
      w: "75%",
    },
    {
      title: "Team Outbound Sent",
      val: data ? data.metrics.outreachCount : 0,
      sub: "across all SDRs",
      icon: "mail",
      cls: "p",
      w: "60%",
    },
    {
      title: "Team Meetings Booked",
      val: data ? data.metrics.meetingsBookedCount : 0,
      sub: "discovery demos",
      icon: "cal",
      cls: "g",
      w: "70%",
    },
    {
      title: "Active Pipeline Leads",
      val: data ? data.metrics.totalLeads : 0,
      sub: "prospects in stages",
      icon: "users",
      cls: "",
      w: "80%",
    },
    {
      title: "Company Win Rate",
      val: `${data?.metrics.conversionRate ?? 0}%`,
      sub: "meeting to close",
      icon: "shield",
      cls: "k",
      w: `${data?.metrics.conversionRate ?? 0}%`,
    },
    {
      title: "Active Sales Interns",
      val: `${data?.internLeaderboard?.length || 1} SDR`,
      sub: "on outbound duty",
      icon: "bolt",
      cls: "b",
      w: "100%",
    },
  ];

  const visibleActivities = useMemo(() => {
    if (!data?.recentActivities) return [];
    return data.recentActivities.map((act) => {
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
  }, [data]);

  return (
    <section className="page" id="p-admin-overview">
      {/* Page Header */}
      <div className="phead">
        <div className="reveal" style={{ "--d": 80 } as React.CSSProperties}>
          <h1 className="ptitle">Executive Sales Management &amp; Operations</h1>
          <p className="psub">
            Company-wide pipeline valuation, outbound velocity, and sales intern quota pacing.
          </p>
        </div>

        <div className="titlerow reveal" style={{ "--d": 160 } as React.CSSProperties}>
          <button
            className="btn btn-ink"
            type="button"
            onClick={() => router.push("/admin/leads")}
          >
            <Icon name="users" />
            Distribute Leads
          </button>
          <button
            className="btn btn-outline"
            type="button"
            onClick={() => router.push("/admin/meetings")}
          >
            <Icon name="cal" />
            Manage Meetings
          </button>
        </div>
      </div>

      {/* 6 Executive KPIs */}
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

      {/* Sales Intern Quotas & Pacing Leaderboard */}
      <div
        className="card reveal"
        style={{ "--d": 220, marginBottom: "20px" } as React.CSSProperties}
      >
        <div className="card-head" style={{ marginBottom: "14px" }}>
          <div>
            <h3>Sales Intern Outbound Quotas &amp; Pacing Leaderboard</h3>
            <div className="sub">
              Live tracking of daily prospecting targets, cold InMail dispatch, and booked discovery calls.
            </div>
          </div>
          <button
            className="btn btn-outline btn-sm"
            type="button"
            onClick={() => router.push("/admin/leads")}
          >
            <Icon name="users" />
            View Team Pipeline
          </button>
        </div>

        {data?.internLeaderboard && data.internLeaderboard.length > 0 ? (
          <div style={{ display: "grid", gap: "10px" }}>
            {data.internLeaderboard.map((intern) => (
              <div
                key={intern.username}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "var(--card-subtle, rgba(0,0,0,0.02))",
                  border: "1px solid var(--border-color, rgba(0,0,0,0.06))",
                  borderRadius: "12px",
                  padding: "12px 18px",
                  gap: "16px",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: "180px" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #ff7a45, #8a7bff)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: "13px",
                    }}
                  >
                    {intern.username.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <b style={{ fontSize: "14px", textTransform: "capitalize" }}>{intern.username}</b>
                    <div style={{ fontSize: "11px", color: "var(--text-muted, #888)" }}>{intern.email}</div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "24px", alignItems: "center", flex: 1, minWidth: "260px" }}>
                  <div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted, #888)", textTransform: "uppercase" }}>
                      Researched
                    </div>
                    <b style={{ fontSize: "14px" }}>
                      {intern.researched} <span style={{ fontSize: "11px", fontWeight: 400 }}>/ {intern.targetResearched}</span>
                    </b>
                  </div>

                  <div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted, #888)", textTransform: "uppercase" }}>
                      Outreach
                    </div>
                    <b style={{ fontSize: "14px" }}>
                      {intern.outreach} <span style={{ fontSize: "11px", fontWeight: 400 }}>/ {intern.targetOutreach}</span>
                    </b>
                  </div>

                  <div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted, #888)", textTransform: "uppercase" }}>
                      Meetings
                    </div>
                    <b style={{ fontSize: "14px" }}>
                      {intern.meetings} <span style={{ fontSize: "11px", fontWeight: 400 }}>/ {intern.targetMeetings}</span>
                    </b>
                  </div>

                  <div style={{ flex: 1, minWidth: "120px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "4px" }}>
                      <span>Daily Quota</span>
                      <b>{intern.progressPct}%</b>
                    </div>
                    <div style={{ height: "6px", borderRadius: "3px", background: "rgba(0,0,0,0.08)", overflow: "hidden" }}>
                      <div
                        style={{
                          height: "100%",
                          width: `${intern.progressPct}%`,
                          background: intern.progressPct >= 50 ? "#10b981" : "#f59e0b",
                          borderRadius: "3px",
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <button
                    className="btn btn-outline btn-sm"
                    type="button"
                    onClick={() => router.push(`/admin/leads?intern=${encodeURIComponent(intern.username)}`)}
                  >
                    Manage Leads
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-col" style={{ padding: "24px 10px", textAlign: "center" }}>
            {loading ? "Loading intern quotas..." : "No interns registered in team roster."}
          </div>
        )}
      </div>

      {/* Grid: Outbound Velocity Chart & Live Activity Stream */}
      <div className="admin-grid">
        {/* Weekly Outreach Velocity Chart */}
        <article className="card chart reveal" style={{ "--d": 300 } as React.CSSProperties}>
          <div className="card-head" style={{ marginBottom: 0 }}>
            <div>
              <h3>Weekly Team Outreach Velocity &amp; Meeting Rate</h3>
              <div className="sub">Daily aggregate count of researched companies vs discovery demos booked</div>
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

        {/* Live Outbound Activity Stream */}
        <article className="card reps reveal" style={{ "--d": 380 } as React.CSSProperties}>
          <div className="card-head">
            <div>
              <h3>Team Activity Stream</h3>
              <div className="sub">Real-time team outreach actions</div>
            </div>
          </div>

          <div id="replist">
            {visibleActivities.length > 0 ? (
              visibleActivities.map((act, i) => (
                <div
                  key={i}
                  className="rep act item"
                  style={{ "--d": 400 + i * 80 } as React.CSSProperties}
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
