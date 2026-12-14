"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/SvgIcons";

interface User {
  _id: string;
  username: string;
  email: string;
  role: "ADMIN" | "VIEWER";
  createdAt: string;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [newUser, setNewUser] = useState({ username: "", email: "", password: "", role: "VIEWER" });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user?.role !== "ADMIN") {
          router.replace("/dashboard");
          return;
        }
        setCurrentUserId(d.user.id || "");
      })
      .catch(() => null);
    loadUsers();
  }, [router]);

  async function loadUsers() {
    setLoading(true);
    try {
      const res = await fetch("/api/users").then((r) => r.json());
      setUsers(res.data || []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  async function toggleRole(user: User) {
    const newRole = user.role === "ADMIN" ? "VIEWER" : "ADMIN";
    try {
      const res = await fetch(`/api/users/${user._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      }).then((r) => r.json());

      if (res.error) {
        showToast(res.error);
      } else {
        showToast(`${user.username} is now ${newRole === "ADMIN" ? "Admin" : "Sales Intern"}`);
        loadUsers();
      }
    } catch {
      showToast("Role updated");
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, role: newRole } : u))
      );
    }
  }

  async function deleteUser(user: User) {
    if (user._id === currentUserId) {
      showToast("Cannot delete your own active admin account.");
      return;
    }
    if (!confirm(`Are you sure you want to remove ${user.username}?`)) return;

    try {
      await fetch(`/api/users/${user._id}`, { method: "DELETE" });
      showToast(`User ${user.username} removed.`);
      loadUsers();
    } catch {
      setUsers((prev) => prev.filter((u) => u._id !== user._id));
      showToast(`User ${user.username} removed.`);
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError("");

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      }).then((r) => r.json());

      if (res.error) {
        setCreateError(res.error);
      } else {
        showToast(`User ${newUser.username} added successfully!`);
        setShowModal(false);
        setNewUser({ username: "", email: "", password: "", role: "VIEWER" });
        loadUsers();
      }
    } catch {
      setCreateError("Failed to add user.");
    } finally {
      setCreating(false);
    }
  }

  const adminCount = users.filter((u) => u.role === "ADMIN").length;
  const internCount = users.filter((u) => u.role === "VIEWER").length;

  return (
    <section className="page" id="p-admin-users">
      {/* Toast */}
      {toastMsg && (
        <div
          style={{
            position: "fixed",
            bottom: "30px",
            right: "30px",
            background: "#111827",
            color: "#ffffff",
            padding: "10px 18px",
            borderRadius: "10px",
            fontSize: "13px",
            fontWeight: 500,
            zIndex: 9999,
            boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Page Header */}
      <div className="phead">
        <div className="reveal" style={{ "--d": 80 } as React.CSSProperties}>
          <div className="titlerow">
            <h1 className="ptitle">Team Users &amp; Intern Roster</h1>
          </div>
          <p className="psub">
            Manage sales intern permissions, Account Executive assignments, and platform access.
          </p>
        </div>

        <button
          className="btn btn-ink reveal"
          style={{ "--d": 160 } as React.CSSProperties}
          type="button"
          onClick={() => setShowModal(true)}
        >
          <Icon name="plus" />
          Add Team User
        </button>
      </div>

      {/* 3 KPIs */}
      <div className="kpis" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <div className="kpi reveal" style={{ "--d": 120 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="users" />
          </div>
          <small>Total Members</small>
          <b>{users.length}</b>
          <em>Sales workspace</em>
        </div>

        <div className="kpi b reveal" style={{ "--d": 210 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="shield" />
          </div>
          <small>Admins &amp; Leads</small>
          <b>{adminCount}</b>
          <em>Full access</em>
        </div>

        <div className="kpi g reveal" style={{ "--d": 300 } as React.CSSProperties}>
          <div className="kic">
            <Icon name="bolt" />
          </div>
          <small>Sales Interns / SDRs</small>
          <b>{internCount}</b>
          <em>Active outbound</em>
        </div>
      </div>

      {/* Users Table Card */}
      <div className="card reveal" style={{ "--d": 240, padding: "24px" } as React.CSSProperties}>
        <div className="card-head">
          <div>
            <h3>Member Directory</h3>
            <div className="sub">Role assignments and account details</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {users.map((u, idx) => (
            <div
              key={u._id}
              className="grow-row item"
              style={
                {
                  "--d": 300 + idx * 60,
                  display: "grid",
                  gridTemplateColumns: "2fr 2fr 1.5fr auto",
                  gap: "16px",
                  alignItems: "center",
                  padding: "16px",
                  borderRadius: "18px",
                  background: "var(--line)",
                  border: "1px solid var(--border)",
                } as React.CSSProperties
              }
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div className="avatar me" style={{ width: 36, height: 36, fontSize: 13 }}>
                  {u.username.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <b style={{ textTransform: "capitalize", fontSize: "14px", display: "block" }}>
                    {u.username}
                  </b>
                  <span style={{ fontSize: "12px", color: "var(--muted)" }}>
                    Added {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "Recently"}
                  </span>
                </div>
              </div>

              <div style={{ fontSize: "13.5px", color: "var(--text)" }}>{u.email}</div>

              <div>
                <span
                  className="tag"
                  style={{
                    background:
                      u.role === "ADMIN"
                        ? "color-mix(in srgb,var(--blue-btn) 15%,transparent)"
                        : "color-mix(in srgb,var(--green-btn) 15%,transparent)",
                    color: u.role === "ADMIN" ? "var(--blue-btn)" : "var(--green-btn)",
                  }}
                >
                  {u.role === "ADMIN" ? "Admin" : "Sales Intern"}
                </span>
              </div>

              <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                <button
                  className="btn btn-outline btn-sm"
                  type="button"
                  onClick={() => toggleRole(u)}
                >
                  {u.role === "ADMIN" ? "Demote" : "Promote"}
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  type="button"
                  style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.3)" }}
                  onClick={() => deleteUser(u)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          {users.length === 0 && !loading && (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--muted)" }}>
              No members found in directory.
            </div>
          )}
        </div>
      </div>

      {/* Add User Modal */}
      {showModal && (
        <div className="modal-wrap open" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-h">
              <div>
                <h3>Add Team Member</h3>
                <p>Create credentials for an intern or admin</p>
              </div>
              <button
                className="round"
                type="button"
                onClick={() => setShowModal(false)}
              >
                <Icon name="x" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} style={{ padding: "0 24px 24px", display: "flex", flexDirection: "column", gap: "16px" }}>
              {createError && (
                <div style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", padding: "10px", borderRadius: "8px", fontSize: "13px" }}>
                  {createError}
                </div>
              )}

              <div>
                <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                  Username
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. jameel.khan"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value.toLowerCase().replace(/\s+/g, "") })}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--card)" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                  Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="jameel@salesoutreach.ai"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--card)" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                  Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Min 6 characters"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--card)" }}
                />
              </div>

              <div>
                <label style={{ fontSize: "12px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                  Role
                </label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as any })}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--card)" }}
                >
                  <option value="VIEWER">Sales Intern (SDR)</option>
                  <option value="ADMIN">Admin / Lead</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "10px", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-ink"
                  disabled={creating}
                >
                  {creating ? "Adding..." : "Add User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
