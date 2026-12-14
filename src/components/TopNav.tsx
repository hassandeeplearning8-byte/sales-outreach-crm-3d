"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { getProject, setProject, subscribeProject } from "@/lib/projectStore";

const C = {
  text:  "#111827",
  light: "#9ca3af",
  muted: "#6b7280",
  black: "#0f1115",
  green: "#00d66f",
} as const;

const Icons = {
  assistant: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  ),
  alerts: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  ),
  dashboard: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  ),
  clients: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  products: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2"/>
      <polyline points="2 17 12 22 22 17"/>
      <polyline points="2 12 12 17 22 12"/>
    </svg>
  ),
  meetings: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  ),
  register: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
    </svg>
  ),
  price: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
    </svg>
  ),
  catalog: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    </svg>
  ),
  addPO: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
      <line x1="12" y1="22.08" x2="12" y2="12"/>
    </svg>
  ),
  users: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  settings: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  ),
  logout: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
      <polyline points="16 17 21 12 16 7"/>
      <line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  mail: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="16" x="2" y="4" rx="2"/>
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
    </svg>
  ),
};

const MAIN_NAV = [
  { href: "/dashboard",  label: "Dashboard",        icon: Icons.dashboard },
  { href: "/clients",    label: "Leads & Research", icon: Icons.clients   },
  { href: "/products",   label: "Products & Pitch", icon: Icons.products  },
  { href: "/meetings",   label: "Meetings",         icon: Icons.meetings  },
  { href: "/assistant",  label: "AI Support",       icon: Icons.assistant },
];
const ADMIN_NAV = [
  { href: "/users",        label: "Team Users",   icon: Icons.users },
];

interface NavUser { username: string; role: string; email: string; }

export default function TopNav() {
  const pathname  = usePathname();
  const router    = useRouter();
  const navRef    = useRef<HTMLDivElement>(null);

  const [user,       setUser]       = useState<NavUser | null>(null);
  const [isAdmin,    setIsAdmin]    = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Project dropdown
  const [projects,  setProjects]  = useState<string[]>([]);
  const [selected,  setSelected]  = useState<string>(getProject());
  const [projOpen,  setProjOpen]  = useState(false);

  // User dropdown
  const [userOpen,  setUserOpen]  = useState(false);

  // Settings modal
  const [settingsOpen,    setSettingsOpen]    = useState(false);
  const [sUsername,       setSUsername]       = useState("");
  const [sEmail,          setSEmail]          = useState("");
  const [sOldPass,        setSOldPass]        = useState("");
  const [sNewPass,        setSNewPass]        = useState("");
  const [sSaving,         setSSaving]         = useState(false);
  const [sError,          setSError]          = useState("");
  const [sSuccess,        setSSuccess]        = useState("");

  // Viewport width for responsive pills
  const [vpw, setVpw] = useState(1920);

  useEffect(() => {
    const update = () => setVpw(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => subscribeProject(p => setSelected(p)), []);

  useEffect(() => {
    fetch("/api/analytics")
      .then(r => r.json())
      .then(d => setProjects(d.projects || []))
      .catch(() => {});
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    function h(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setProjOpen(false);
        setUserOpen(false);
      }
    }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  // Close modal on Escape
  useEffect(() => {
    function h(e: KeyboardEvent) {
      if (e.key === "Escape") { setSettingsOpen(false); setUserOpen(false); setProjOpen(false); }
    }
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, []);

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(d => {
      if (d.user) {
        setUser(d.user);
        if (d.user.role === "ADMIN") setIsAdmin(true);
      }
    }).catch(() => null);
  }, []);

  function openSettings() {
    if (!user) return;
    setSUsername(user.username);
    setSEmail(user.email || "");
    setSOldPass(""); setSNewPass(""); setSError(""); setSSuccess("");
    setUserOpen(false);
    setSettingsOpen(true);
  }

  async function handleSaveSettings() {
    if (sNewPass && !sOldPass) { setSError("Enter your current password to set a new one."); return; }
    setSSaving(true); setSError(""); setSSuccess("");
    try {
      const body: Record<string, string> = { username: sUsername, email: sEmail };
      if (sNewPass) { body.oldPassword = sOldPass; body.newPassword = sNewPass; }
      const res  = await fetch("/api/auth/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) {
        setSError(data.error || "Update failed");
      } else {
        setSSuccess("Profile updated!");
        setUser(prev => prev ? { ...prev, username: data.user.username, email: data.user.email } : prev);
        setSOldPass(""); setSNewPass("");
        setTimeout(() => setSSuccess(""), 3000);
      }
    } catch { setSError("Network error"); }
    finally   { setSSaving(false); }
  }

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function selectProj(p: string) { setProject(p); setSelected(p); setProjOpen(false); }

  const navItems    = [...MAIN_NAV, ...(isAdmin ? ADMIN_NAV : [])];
  const isDashboard = pathname === "/dashboard";

  // Responsive pill sizes
  const sm = vpw < 1366;
  const xs = vpw < 1200;
  const pillPad  = xs ? "8px 10px"  : sm ? "10px 14px"  : "12px 18px";
  const pillFont = xs ? 12           : sm ? 13            : 14;
  const pillGap  = xs ? 5            : sm ? 6             : 8;
  const navGap   = xs ? 5            : sm ? 7             : 8;

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "10px 14px", border: "1px solid #e5e7eb",
    borderRadius: 10, fontSize: 14, background: "#f9fafb", color: C.text,
    outline: "none", boxSizing: "border-box", fontFamily: "Inter, sans-serif",
  };

  return (
    <>
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes modalIn { from { opacity:0; transform:scale(0.95); } to { opacity:1; transform:scale(1); } }
      `}</style>

      <nav ref={navRef} style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: sm ? "12px 20px" : "14px 28px",
        flexShrink: 0, position: "relative", zIndex: 100,
      }}>

        {/* ── Left: logo + plant selector ── */}
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexShrink: 0 }}>
          <Link href="/dashboard" style={{ textDecoration: "none", display: "flex", alignItems: "center" }}>
            <Image
              src="/logo.png"
              alt="Sales Portal"
              width={130}
              height={40}
              style={{ objectFit: "contain", height: 38, width: "auto", display: "block" }}
              priority
            />
          </Link>

          {(isDashboard || pathname === "/clients" || pathname === "/assistant" || pathname === "/meetings") && (
            <div style={{ position: "relative" }}>
              <button
                onClick={() => setProjOpen(o => !o)}
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: sm ? "8px 14px" : "10px 18px",
                  background: "#ffffff", border: "1px solid #E2E8F0", borderRadius: 24,
                  fontSize: sm ? 12 : 13, fontWeight: 600, color: C.text,
                  cursor: "pointer", fontFamily: "Inter, sans-serif",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  minWidth: sm ? 170 : 210,
                }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10"/>
                  <polygon points="12 8 8 12 12 16 16 12 12 8"/>
                </svg>
                <span style={{ flex: 1, textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {selected === "all" ? "All Target Sectors" : selected}
                </span>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2.5"
                  style={{ transform: projOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s", flexShrink: 0 }}>
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>

              {projOpen && (
                <div style={{
                  position: "absolute", top: "calc(100% + 8px)", left: 0, zIndex: 300,
                  background: "#ffffff", borderRadius: 16, padding: 6,
                  boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
                  minWidth: sm ? 200 : 240, maxHeight: 260, overflowY: "auto",
                  animation: "fadeUp 0.15s ease",
                }}>
                  {["all", "B2B SaaS & Tech", "Logistics & Supply Chain", "Healthcare & Pharma", "Enterprise Manufacturing"].map(p => {
                    const active = p === selected;
                    return (
                      <div key={p} onClick={() => selectProj(p)} style={{
                        padding: "10px 14px", borderRadius: 10, cursor: "pointer",
                        fontSize: 13, fontWeight: active ? 600 : 500,
                        background: active ? "#0F172A" : "transparent",
                        color: active ? "#fff" : C.text, transition: "background 0.12s",
                      }}>
                        {p === "all" ? "All Target Sectors" : p}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Center: nav pills ── */}
        <div style={{ display: "flex", gap: navGap, flexWrap: "nowrap", flexShrink: 1, overflow: "hidden" }}>
          {navItems.map(item => {
            const active = pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} style={{ textDecoration: "none", flexShrink: 0 }}>
                <div style={{
                  display: "flex", alignItems: "center", gap: pillGap,
                  padding: pillPad, background: active ? C.black : "#ffffff",
                  borderRadius: 24, fontSize: pillFont, fontWeight: 500,
                  color: active ? "#ffffff" : C.text,
                  boxShadow: "0 2px 10px rgba(0,0,0,0.07)",
                  cursor: "pointer", transition: "all 0.15s",
                  whiteSpace: "nowrap",
                }}>
                  {item.icon}
                  {item.label}
                </div>
              </Link>
            );
          })}
        </div>

        {/* ── Right: user dropdown ── */}
        {user && (
          <div style={{ position: "relative", flexShrink: 0 }}>
            <div
              onClick={() => setUserOpen(o => !o)}
              style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
              <div style={{
                width: 38, height: 38, borderRadius: "50%", background: "#e5e7eb",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 14, fontWeight: 700, color: C.text, flexShrink: 0,
              }}>
                {user.username[0].toUpperCase()}
              </div>
              {!xs && (
                <div style={{ lineHeight: 1.2 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: C.text, textTransform: "capitalize", whiteSpace: "nowrap" }}>
                    {user.username}
                  </p>
                  <p style={{ fontSize: 11, color: C.light, marginTop: 2 }}>
                    {user.role === "ADMIN" ? "Admin Account" : "Standard Account"}
                  </p>
                </div>
              )}
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2.5"
                style={{ transform: userOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s", flexShrink: 0 }}>
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </div>

            {userOpen && (
              <div style={{
                position: "absolute", top: "calc(100% + 10px)", right: 0, zIndex: 300,
                background: "#ffffff", borderRadius: 16, padding: 6,
                boxShadow: "0 8px 32px rgba(0,0,0,0.12)", minWidth: 180,
                animation: "fadeUp 0.15s ease",
              }}>
                <div onClick={openSettings} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 14px", borderRadius: 10, cursor: "pointer",
                  fontSize: 13, fontWeight: 500, color: C.text,
                  transition: "background 0.12s",
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#f9fafb")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  {Icons.settings}
                  Account Settings
                </div>
                <div style={{ height: 1, background: "#f3f4f6", margin: "4px 10px" }} />
                <div onClick={handleLogout} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 14px", borderRadius: 10, cursor: "pointer",
                  fontSize: 13, fontWeight: 500, color: "#ef4444",
                  transition: "background 0.12s",
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#fff1f2")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  {Icons.logout}
                  {loggingOut ? "Signing out…" : "Sign Out"}
                </div>
              </div>
            )}
          </div>
        )}
      </nav>

      {/* ── Settings modal ── */}
      {settingsOpen && (
        <div
          onClick={() => setSettingsOpen(false)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000,
            display: "flex", alignItems: "center", justifyContent: "center",
            backdropFilter: "blur(4px)",
          }}>
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: "#ffffff", borderRadius: 24, padding: 32,
              width: "min(460px, calc(100vw - 48px))",
              boxShadow: "0 24px 64px rgba(0,0,0,0.15)",
              animation: "modalIn 0.2s ease",
              fontFamily: "Inter, sans-serif",
            }}>
            {/* Modal header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div>
                <p style={{ fontSize: 18, fontWeight: 700, color: C.text }}>Account Settings</p>
                <p style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>Update your profile and password</p>
              </div>
              <button onClick={() => setSettingsOpen(false)} style={{
                width: 32, height: 32, borderRadius: "50%", border: "none",
                background: "#f3f4f6", cursor: "pointer", display: "flex",
                alignItems: "center", justifyContent: "center", color: C.muted,
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Profile section */}
            <p style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 12 }}>
              Profile
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
              <div>
                <p style={{ fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 6 }}>Username</p>
                <input style={inputStyle} value={sUsername}
                  onChange={e => setSUsername(e.target.value)} placeholder="Username" />
              </div>
              <div>
                <p style={{ fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 6 }}>Email</p>
                <input style={inputStyle} type="email" value={sEmail}
                  onChange={e => setSEmail(e.target.value)} placeholder="Email address" />
              </div>
            </div>

            {/* Password section */}
            <div style={{ height: 1, background: "#f3f4f6", marginBottom: 20 }} />
            <p style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 12 }}>
              Change Password
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
              <div>
                <p style={{ fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 6 }}>Current password</p>
                <input style={inputStyle} type="password" value={sOldPass}
                  onChange={e => setSOldPass(e.target.value)} placeholder="Enter current password" />
              </div>
              <div>
                <p style={{ fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 6 }}>New password</p>
                <input style={inputStyle} type="password" value={sNewPass}
                  onChange={e => setSNewPass(e.target.value)} placeholder="Enter new password" />
              </div>
            </div>

            {/* Feedback */}
            {sError   && <p style={{ fontSize: 13, color: "#ef4444", marginBottom: 12, fontWeight: 500 }}>{sError}</p>}
            {sSuccess  && <p style={{ fontSize: 13, color: "#059669", marginBottom: 12, fontWeight: 500 }}>{sSuccess}</p>}

            {/* Actions */}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => setSettingsOpen(false)} style={{
                padding: "10px 20px", borderRadius: 12, border: "1px solid #e5e7eb",
                background: "#ffffff", fontSize: 14, fontWeight: 500, color: C.muted,
                cursor: "pointer", fontFamily: "Inter, sans-serif",
              }}>Cancel</button>
              <button onClick={handleSaveSettings} disabled={sSaving} style={{
                padding: "10px 24px", borderRadius: 12, border: "none",
                background: C.black, fontSize: 14, fontWeight: 600, color: "#ffffff",
                cursor: sSaving ? "not-allowed" : "pointer", fontFamily: "Inter, sans-serif",
                opacity: sSaving ? 0.7 : 1,
              }}>
                {sSaving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
