"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "./ThemeProvider";
import { Icon } from "./SvgIcons";
import { CustomDropdown } from "./CustomDropdown";

export const SECTORS = [
  "Supply Chain",
  "B2B SaaS / Cloud",
  "Pharmaceutical",
  "Healthcare",
  "Manufacturing",
];

interface UserProfile {
  id: string;
  username: string;
  email: string;
  role: "ADMIN" | "VIEWER";
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { mode, setMode, palette, setPalette, targetSector, setTargetSector } = useTheme();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setUser(d.user);
      })
      .catch(() => null);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore
    }
    router.push("/login");
    router.refresh();
  };

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: "grid", sideIcon: "home" },
    { href: "/clients", label: "Leads & Research", icon: "users", sideIcon: "pie" },
    { href: "/outreach", label: "Email Outreach", icon: "mail", sideIcon: "mail" },
    { href: "/products", label: "Products & Pitch", icon: "layers", sideIcon: "book" },
    { href: "/meetings", label: "Meetings", icon: "cal", sideIcon: "cal" },
    { href: "/assistant", label: "AI Support", icon: "chat", sideIcon: "inbox" },
  ];

  const getInitials = (name?: string) => {
    if (!name) return "S";
    return name
      .replace(/^(Dr\.?|Mr\.?|Ms\.?)\s+/i, "")
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 1)
      .join("")
      .toUpperCase();
  };

  return (
    <main className="app" id="app">
      {/* Brand logo square */}
      <Link href="/dashboard" className="logo fade-x" style={{ "--d": 0 } as React.CSSProperties} title="Dashboard">
        <img
          src={mode === "dark" ? "/logo-dark.png" : "/logo-light.png"}
          alt="Cognos Logo"
          style={{ width: "32px", height: "32px", objectFit: "contain" }}
        />
      </Link>

      {/* Topbar */}
      <header className="topbar">
        {/* Workspace Switcher Pill for Admin, or Sector Dropdown for Interns */}
        {user?.role === "ADMIN" ? (
          <div
            className="glass reveal"
            style={{
              "--d": 60,
              display: "inline-flex",
              alignItems: "center",
              padding: "4px",
              borderRadius: "14px",
              gap: "4px",
            } as React.CSSProperties}
          >
            <button
              type="button"
              onClick={() => router.push("/admin")}
              style={{
                padding: "6px 14px",
                borderRadius: "10px",
                fontSize: "12px",
                fontWeight: 500,
                display: "flex",
                alignItems: "center",
                gap: "6px",
                background: "transparent",
                color: "var(--text-muted, #777)",
                border: "none",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              title="Switch to Admin Console"
            >
              <Icon name="shield" />
              Admin Console
            </button>
            <button
              type="button"
              className="active"
              style={{
                padding: "6px 14px",
                borderRadius: "10px",
                fontSize: "12px",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: "6px",
                background: "var(--card-bg, #fff)",
                color: "var(--text-main, #111)",
                border: "1px solid var(--border-color, rgba(0,0,0,0.08))",
                boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
                cursor: "default",
              }}
            >
              <Icon name="target" />
              Rep Workstation
            </button>
          </div>
        ) : (
          <div className="sector reveal" style={{ "--d": 60 } as React.CSSProperties}>
            <span className="ic">
              <Icon name="target" />
            </span>
            <CustomDropdown
              variant="sector"
              value={targetSector}
              onChange={setTargetSector}
              aria-label="Target sector"
              options={[
                { value: "all", label: "All Target Sectors" },
                ...SECTORS.map((s) => ({ value: s, label: s })),
              ]}
            />
          </div>
        )}

        {/* Center navigation pills */}
        <nav className="nav glass reveal" style={{ "--d": 100 } as React.CSSProperties}>
          {navLinks.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "active" : ""}
              >
                <Icon name={item.icon} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right action icons & user */}
        <div className="actions glass reveal" style={{ "--d": 160 } as React.CSSProperties}>
          {/* Palette toggle (Aurora / Ember) */}
          <div className="palette-toggle">
            <button
              type="button"
              className={palette === "aurora" ? "on" : ""}
              onClick={() => setPalette("aurora")}
            >
              <i style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#8a7bff", display: "inline-block" }} />
              Aurora
            </button>
            <button
              type="button"
              className={palette === "ember" ? "on" : ""}
              onClick={() => setPalette("ember")}
            >
              <i style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#ff7a45", display: "inline-block" }} />
              Ember
            </button>
          </div>

          <button className="icon-btn" aria-label="Notifications" type="button" title="Notifications">
            <Icon name="bell" />
            <span className="dot" />
          </button>
          <button
            className="icon-btn"
            id="logout"
            aria-label="Sign out"
            title="Sign out"
            type="button"
            onClick={handleLogout}
          >
            <Icon name="out" />
          </button>
          <div className="user">
            <div className="avatar me">{getInitials(user?.username)}</div>
            <div>
              <b style={{ textTransform: "capitalize" }}>{user?.username || "Sales Intern"}</b>
              <span>{user?.role === "ADMIN" ? "Admin Account" : "Standard Account"}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Left side dock */}
      <aside className="side fade-x" style={{ "--d": 200 } as React.CSSProperties}>
        <div className="group">
          {navLinks.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "active" : ""}
                aria-label={item.label}
                title={item.label}
              >
                <Icon name={item.sideIcon} />
              </Link>
            );
          })}
        </div>

        {/* Mode switcher (light / dark) */}
        <div className="group mode">
          <button
            type="button"
            className={mode === "light" ? "active" : ""}
            onClick={() => setMode("light")}
            aria-label="Light mode"
            title="Light mode"
          >
            <Icon name="sun" />
          </button>
          <button
            type="button"
            className={mode === "dark" ? "active" : ""}
            onClick={() => setMode("dark")}
            aria-label="Dark mode"
            title="Dark mode"
          >
            <Icon name="moon" />
          </button>
        </div>
      </aside>

      {/* Main Page Area */}
      <div style={{ position: "relative", minHeight: "calc(100vh - 200px)" }}>
        {children}
      </div>
    </main>
  );
}

