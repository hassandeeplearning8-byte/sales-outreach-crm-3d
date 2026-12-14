"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";

const Icons = {
  dashboard: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>),
  register:  (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>),
  addPO:     (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>),
  price:     (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>),
  users:     (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>),
  mail:      (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>),
  logout:    (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>),
  chevR:     (<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>),
  chevL:     (<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>),
};

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: Icons.dashboard },
  { href: "/clients",   label: "Leads & Research", icon: Icons.register },
  { href: "/outreach",  label: "Email Outreach", icon: Icons.mail },
  { href: "/products",  label: "Products & Pitch", icon: Icons.price },
  { href: "/meetings",  label: "Meetings", icon: Icons.addPO },
  { href: "/assistant", label: "AI Copilot", icon: Icons.dashboard },
];
const ADMIN_NAV = [
  { href: "/users",        label: "Users",        icon: Icons.users },
  // { href: "/email-config", label: "Email Config", icon: Icons.mail  },
];

export default function Sidebar() {
  const pathname  = usePathname();
  const router    = useRouter();
  const [collapsed,  setCollapsed]  = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [isAdmin,    setIsAdmin]    = useState(false);
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(d => {
      if (d.user?.role === "ADMIN") setIsAdmin(true);
      if (d.user) setUser(d.user);
    }).catch(() => null);
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function NavItem({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
    const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
    return (
      <Link href={href} style={{ textDecoration: "none" }}>
        <div style={{
          display: "flex", alignItems: "center",
          gap: collapsed ? 0 : 11,
          padding: collapsed ? "5px 0" : "5px 8px",
          justifyContent: collapsed ? "center" : "flex-start",
          borderRadius: 12, marginBottom: 2,
          background: active ? "rgba(0,0,0,0.04)" : "transparent",
          cursor: "pointer", transition: "background 0.12s",
        }}
          onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "rgba(0,0,0,0.03)"; }}
          onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
          title={collapsed ? label : undefined}
        >
          {/* Icon box */}
          <div style={{
            width: 34, height: 34, borderRadius: 10, flexShrink: 0,
            background: active ? "#0A0A0A" : "#F3F4F6",
            color: active ? "#FFFFFF" : "#6B7280",
            border: active ? "none" : "1px solid #E5E7EB",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.12s",
          }}>{icon}</div>
          {!collapsed && (
            <span style={{
              fontSize: 13.5, fontWeight: active ? 600 : 500,
              color: active ? "#111827" : "#9CA3AF",
              whiteSpace: "nowrap",
            }}>{label}</span>
          )}
        </div>
      </Link>
    );
  }

  return (
    <aside style={{
      width: collapsed ? 64 : 220,
      minHeight: "100vh", flexShrink: 0,
      background: "#FFFFFF",
      borderRight: "1px solid #E5E7EB",
      display: "flex", flexDirection: "column",
      transition: "width 0.22s ease",
      position: "relative",
    }}>

      {/* Logo */}
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: collapsed ? "center" : "flex-start",
        gap: 10, padding: collapsed ? "18px 0" : "16px 14px",
        borderBottom: "1px solid #E5E7EB", minHeight: 66,
      }}>
        {collapsed ? (
          <div style={{
            width: 34, height: 34, borderRadius: 8, flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Image src="/favicon.png" alt="Sales Outreach" width={28} height={28} style={{ objectFit: "contain" }} />
          </div>
        ) : (
          <Image src="/logo.png" alt="Sales Outreach" width={110} height={34} style={{ objectFit: "contain", height: 32, width: "auto" }} />
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 8px", overflowY: "auto" }}>
        {NAV.map(item => <NavItem key={item.href} {...item} />)}

        {isAdmin && (
          <>
            <div style={{ height: 1, background: "#F3F4F6", margin: "10px 0" }} />
            {ADMIN_NAV.map(item => <NavItem key={item.href} {...item} />)}
          </>
        )}
      </nav>

      {/* User */}
      {user && (
        <div style={{ padding: collapsed ? "8px 0" : "8px 8px", borderTop: "1px solid #E5E7EB" }}>
          <div style={{
            display: "flex", alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            gap: 10, padding: collapsed ? "6px 0" : "8px 8px", borderRadius: 10,
          }}>
            <div style={{
              width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
              background: "#F3F4F6", border: "1px solid #E5E7EB",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#6B7280", fontWeight: 800, fontSize: 13,
            }}>
              {user.username[0].toUpperCase()}
            </div>
            {!collapsed && (
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: "#111827", textTransform: "capitalize", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.username}</p>
                <p style={{ fontSize: 10, fontWeight: 600, color: "#22C55E", textTransform: "uppercase", letterSpacing: "0.05em" }}>{user.role}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Logout */}
      <div style={{ padding: collapsed ? "4px 0 12px" : "4px 8px 12px" }}>
        <button onClick={handleLogout} disabled={loggingOut}
          style={{
            display: "flex", alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            gap: 12, width: "100%",
            padding: collapsed ? "7px 0" : "7px 10px",
            borderRadius: 12, background: "transparent", border: "none", cursor: "pointer",
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.06)"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
          title={collapsed ? "Logout" : undefined}
        >
          <div style={{
            width: 34, height: 34, borderRadius: 10, flexShrink: 0,
            background: "#FEF2F2", color: "#EF4444",
            border: "1px solid #FEE2E2",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>{Icons.logout}</div>
          {!collapsed && <span style={{ fontSize: 13.5, fontWeight: 500, color: "#9CA3AF" }}>{loggingOut ? "Logging out…" : "Logout"}</span>}
        </button>
      </div>

      {/* Collapse toggle */}
      <button onClick={() => setCollapsed(!collapsed)} style={{
        position: "absolute", right: -12, top: 74,
        width: 24, height: 24, borderRadius: "50%",
        background: "#FFFFFF", border: "1px solid #E5E7EB",
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", color: "#6B7280", zIndex: 20,
      }}>
        {collapsed ? Icons.chevR : Icons.chevL}
      </button>
    </aside>
  );
}
