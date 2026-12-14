"use client";

import { Icon } from "./SvgIcons";

interface Props {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({ title, message, confirmLabel = "Confirm", danger = false, onConfirm, onCancel }: Props) {
  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000 }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div style={{ background: "#fff", borderRadius: 16, padding: "32px", width: "100%", maxWidth: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.25)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 20 }}>
          <div style={{
            width: 44, height: 44, borderRadius: "50%", flexShrink: 0,
            background: danger ? "#FEE2E2" : "#FEF3C7",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
          }}>
            <Icon name={danger ? "trash" : "shield"} />
          </div>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: "#111827", marginBottom: 6 }}>{title}</h3>
            <p style={{ fontSize: 13, color: "#6B7280", lineHeight: 1.6 }}>{message}</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button
            onClick={onCancel}
            style={{ padding: "10px 20px", borderRadius: 8, border: "1.5px solid #E5E7EB", background: "#fff", color: "#374151", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            style={{
              padding: "10px 20px", borderRadius: 8, border: "none",
              background: danger ? "#EF4444" : "#F59E0B",
              color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer",
              boxShadow: danger ? "0 4px 12px rgba(239,68,68,0.3)" : "0 4px 12px rgba(245,158,11,0.3)",
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
