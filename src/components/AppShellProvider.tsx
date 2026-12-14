"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { DashboardShell } from "./DashboardShell";

export function AppShellProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/login" || pathname?.startsWith("/login");
  const isAdminPage = pathname === "/admin" || pathname?.startsWith("/admin");

  if (isLoginPage || isAdminPage) {
    return <>{children}</>;
  }

  return <DashboardShell>{children}</DashboardShell>;
}

