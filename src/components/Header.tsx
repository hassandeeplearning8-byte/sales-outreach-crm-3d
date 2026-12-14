"use client";

interface Props {
  title: string;
  leftContent?: React.ReactNode;
  rightContent?: React.ReactNode;
}

export default function Header({ title, leftContent, rightContent }: Props) {
  const today = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

  return (
    <header style={{
      background: "#FFFFFF",
      borderBottom: "1px solid #E5E7EB",
      padding: "0 24px",
      height: 60,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexShrink: 0,
    }}>
      {/* Left */}
      <div style={{ zIndex: 1, minWidth: 140 }}>
        {leftContent ?? (
          <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: "#9CA3AF", letterSpacing: "0.04em", textTransform: "uppercase" }}>Sales Outreach</p>
        )}
      </div>

      {/* Center */}
      <div style={{ position: "absolute", left: 0, right: 0, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
        <h1 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#111827", letterSpacing: "-0.02em" }}>{title}</h1>
      </div>

      {/* Right */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, zIndex: 1, minWidth: 170, justifyContent: "flex-end" }}>
        <span style={{
          fontSize: 11, color: "#6B7280", fontWeight: 500, whiteSpace: "nowrap",
          background: "#F3F4F6", border: "1px solid #E5E7EB",
          borderRadius: 8, padding: "4px 10px",
        }}>{today}</span>
        {rightContent}
      </div>
    </header>
  );
}
