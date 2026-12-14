"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import { Icon } from "@/components/SvgIcons";

interface UserProfile {
  id: string;
  username: string;
  email: string;
  role: "ADMIN" | "VIEWER";
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { mode, setMode, palette, setPalette } = useTheme();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.user || d.user.role !== "ADMIN") {
          router.replace("/dashboard");
          return;
        }
        setUser(d.user);
      })
      .catch(() => {
        router.replace("/dashboard");
      });
  }, [router]);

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
    { href: "/admin", label: "Overview", icon: "grid", sideIcon: "home", exact: true },
    { href: "/admin/leads", label: "Lead Distribution", icon: "users", sideIcon: "pie" },
    { href: "/admin/products", label: "Products & Pricing", icon: "layers", sideIcon: "book" },
    { href: "/admin/meetings", label: "Meetings Governance", icon: "cal", sideIcon: "cal" },
    { href: "/admin/users", label: "Team Roster", icon: "users", sideIcon: "users" },
  ];

  const getInitials = (name?: string) => {
    if (!name) return "A";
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
      <Link href="/admin" className="logo fade-x" style={{ "--d": 0 } as React.CSSProperties} title="Admin Console">
        <img
          src={mode === "dark" ? "/logo-dark.png" : "/logo-light.png"}
          alt="Cognos Logo"
          style={{ width: "32px", height: "32px", objectFit: "contain" }}
        />
      </Link>

      {/* Topbar */}
      <header className="topbar">
        {/* Workspace Switcher Pill on the Left */}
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
            <Icon name="shield" />
            Admin Console
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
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
            title="Switch to Sales Intern Workstation"
          >
            <Icon name="target" />
            Rep Workstation
          </button>
        </div>

        {/* Center navigation pills */}
        <nav className="nav glass reveal" style={{ "--d": 100 } as React.CSSProperties}>
          {navLinks.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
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
              <b style={{ textTransform: "capitalize" }}>{user?.username || "Admin"}</b>
              <span>Admin Account</span>
            </div>
          </div>
        </div>
      </header>

      {/* Left side dock */}
      <aside className="side fade-x" style={{ "--d": 200 } as React.CSSProperties}>
        <div className="group">
          {navLinks.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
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
