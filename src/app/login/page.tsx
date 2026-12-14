"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/SvgIcons";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError("Please enter your work email.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "20px",
      }}
    >
      <div className="lg glass">
        {/* Left Art Section */}
        <section className="lg-art">
          <div className="lg-brand" style={{ color: "#FFFFFF" }}>
            <span className="lg-logo" style={{ overflow: "hidden", display: "grid", placeItems: "center" }}>
              <img
                src="/logo-dark.png"
                alt="Logo"
                style={{ width: "26px", height: "26px", objectFit: "contain" }}
              />
            </span>
            <b id="lg-brand-title" style={{ color: "#FFFFFF" }}>AI Sales Portal</b>
          </div>

          <h2 style={{ color: "#FFFFFF", textShadow: "none" }}>
            Every prospect,
            <br />
            one calm workspace.
          </h2>

          <p style={{ color: "rgba(255, 255, 255, 0.85)" }}>
            Research on LinkedIn, book discovery calls and follow your pipeline from a single
            intelligent dashboard.
          </p>

          <div className="lg-cards">
            <div className="lg-c p">
              <small>Meetings booked</small>
              <b>
                2<span> / 3 daily goal</span>
              </b>
              <div className="kbar">
                <i style={{ width: "67%" }}></i>
              </div>
            </div>

            <div className="lg-c g">
              <small>Pipeline value</small>
              <b>$24,500</b>
              <svg viewBox="0 0 120 36" preserveAspectRatio="none">
                <path d="M0 30 C20 28 28 14 48 18 S80 4 96 10 112 6 120 2" />
              </svg>
            </div>
          </div>
        </section>

        {/* Right Form Section */}
        <section className="lg-form">
          <span className="eyebrow">Welcome back</span>
          <h1>Sign in to your workspace</h1>
          <p className="psub">Use your work credentials to continue to the sales outreach dashboard.</p>

          <form onSubmit={handleSubmit} noValidate>
            <label className="lf">
              <span>Work email</span>
              <div className={`lfield ${error && !username ? "bad" : ""}`}>
                <Icon name="mail" />
                <input
                  id="lemail"
                  type="email"
                  placeholder="Enter your email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                  style={{
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    boxShadow: "none",
                  }}
                />
              </div>
            </label>

            <label className="lf">
              <span>Password</span>
              <div className={`lfield ${error && !password ? "bad" : ""}`}>
                <Icon name="lock" />
                <input
                  id="lpass"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  style={{
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    boxShadow: "none",
                  }}
                />
                <button
                  type="button"
                  id="leye"
                  aria-label="Toggle password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <Icon name="eye" />
                </button>
              </div>
            </label>

            <div className="lrow">
              <label className="lchk">
                <input
                  type="checkbox"
                  id="lremember"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Remember me
              </label>
              <a
                href="#forgot"
                onClick={(e) => {
                  e.preventDefault();
                  alert("Please contact your workspace administrator to reset your password.");
                }}
              >
                Forgot password?
              </a>
            </div>

            {error && (
              <div className="lerr" role="alert">
                {error}
              </div>
            )}

            <button
              className={`btn btn-ink lgo ${loading ? "load" : ""}`}
              id="lgo"
              type="submit"
              disabled={loading}
              style={{ marginTop: "16px" }}
            >
              <span>{loading ? "Signing in…" : "Sign in"}</span>
              <i className="spin" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
