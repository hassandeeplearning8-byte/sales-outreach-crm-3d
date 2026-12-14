"use client";

import React, { useState, useRef, useEffect } from "react";
import { Icon } from "@/components/SvgIcons";
import { useTheme } from "@/components/ThemeProvider";
import { SECTORS } from "@/components/DashboardShell";
import { CustomDropdown } from "@/components/CustomDropdown";
import { AssistantResponse } from "@/types/assistant";

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
  payload?: AssistantResponse;
}

interface ChatSession {
  id: string;
  title: string;
  sector: string;
  messages: ChatMessage[];
}

const SUGGESTED_PROMPTS = [
  {
    label: "Handle 'Already have a vendor'",
    query: "How should I handle the client objection 'We already have a vendor and are satisfied with them'?",
  },
  {
    label: "Cold InMail for Logistics VP",
    query: "Write a high-converting LinkedIn InMail for a Head of Logistics who wants to cut manual dispatch delays.",
  },
  {
    label: "Ghosted Lead Follow-up Cadence",
    query: "Give me a high-converting 3-touch follow-up cadence for a prospect who accepted my LinkedIn connection but never replied to my pitch.",
  },
  {
    label: "Enterprise ROI Rebuttal",
    query: "How do I justify our $1,299/mo Growth plan to an HR Director who thinks manual hiring is cheaper?",
  },
];

export default function AssistantPage() {
  const { targetSector, setTargetSector } = useTheme();

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const isFirstMount = useRef(true);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      window.scrollTo(0, 0);
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }
      return;
    }

    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTo({
        top: chatScrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, loading]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleSelectSession = (sess: ChatSession) => {
    setActiveSessionId(sess.id);
    setMessages(sess.messages);
  };

  const handleNewChat = () => {
    const newSess: ChatSession = {
      id: `sess-${Date.now()}`,
      title: "New Sales Consultation",
      sector: targetSector,
      messages: [],
    };
    setSessions([newSess, ...sessions]);
    setActiveSessionId(newSess.id);
    setMessages([]);
  };

  const handleSendQuery = async (queryText?: string) => {
    const promptToSend = queryText || input;
    if (!promptToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      sender: "user",
      text: promptToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: promptToSend, plantCode: targetSector }),
      });

      const json = await res.json();
      const botText =
        json.data?.summaryText ||
        json.data?.response ||
        "I analyzed your sales query. Use a personalized observation hook, highlight the cost of manual workflows, and conclude with a low-friction 15-minute discovery call CTA.";

      const botMsg: ChatMessage = {
        id: `msg-${Date.now()}-a`,
        sender: "assistant",
        text: botText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        payload: json.data,
      };

      setMessages([...updatedMessages, botMsg]);

      // Update session title if first message
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? {
                ...s,
                title: s.title === "New Sales Consultation" ? promptToSend.slice(0, 36) + "…" : s.title,
                messages: [...updatedMessages, botMsg],
              }
            : s
        )
      );
    } catch {
      showToast("Network error contacting AI Sales Copilot");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => showToast("Script copied to clipboard"));
    }
  };

  return (
    <section className="page" id="p-ai">
      {/* Page Header */}
      <div className="phead">
        <div className="reveal" style={{ "--d": 80 } as React.CSSProperties}>
          <div className="titlerow">
            <h1 className="ptitle">AI Sales Copilot &amp; Support</h1>
          </div>
          <p className="psub">
            Empower interns with instant objection handling, high-converting LinkedIn InMail scripts,
            and conversation frameworks.
          </p>
        </div>

        <div className="titlerow reveal" style={{ "--d": 160 } as React.CSSProperties}>
          <button className="btn btn-ink" type="button" onClick={handleNewChat}>
            <Icon name="plus" />
            New Consultation
          </button>
        </div>
      </div>

      {/* Main 2-Column Chat Layout */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "280px 1fr",
          gap: "20px",
          alignItems: "start",
        }}
      >
        {/* Left Column: Recent Chats */}
        <aside className="card reveal" style={{ "--d": 200, padding: "18px" } as React.CSSProperties}>
          <div className="card-head" style={{ marginBottom: "12px" }}>
            <h3>Consultations</h3>
            <span className="badge consult-count" style={{ fontSize: "11px" }}>
              {sessions.length}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {sessions.map((sess) => {
              const active = sess.id === activeSessionId;
              return (
                <button
                  key={sess.id}
                  type="button"
                  onClick={() => handleSelectSession(sess)}
                  className={`consult-btn ${active ? "active" : ""}`}
                >
                  <Icon name="chat" />
                  <span
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      flex: 1,
                    }}
                  >
                    {sess.title}
                  </span>
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: "20px", paddingTop: "14px", borderTop: "1px solid var(--line)" }}>
            <label style={{ fontSize: "11px", fontWeight: 600, color: "var(--muted)", display: "block", marginBottom: "6px" }}>
              Target Sector Context
            </label>
            <CustomDropdown
              variant="pill"
              style={{ width: "100%" }}
              value={targetSector}
              onChange={setTargetSector}
              aria-label="Target sector context"
              options={[
                { value: "all", label: "All Sectors" },
                ...SECTORS.map((s) => ({ value: s, label: s })),
              ]}
            />
          </div>
        </aside>

        {/* Right Column: Chat Window */}
        <div
          className="card reveal"
          style={{
            "--d": 260,
            display: "flex",
            flexDirection: "column",
            minHeight: "580px",
            height: "calc(100vh - 240px)",
            padding: "20px",
          } as React.CSSProperties}
        >
          {/* Suggested Prompt Chips */}
          <div
            style={{
              display: "flex",
              gap: "8px",
              flexWrap: "wrap",
              paddingBottom: "14px",
              borderBottom: "1px solid var(--line)",
              marginBottom: "16px",
            }}
          >
            {SUGGESTED_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                className="chip"
                style={{ fontSize: "12px", padding: "6px 12px" }}
                onClick={() => handleSendQuery(p.query)}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Messages Area */}
          <div
            ref={chatScrollRef}
            style={{
              flex: 1,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              paddingRight: "8px",
            }}
          >
            {messages.length === 0 && (
              <div
                style={{
                  margin: "auto",
                  textAlign: "center",
                  maxWidth: "400px",
                  color: "var(--muted)",
                }}
              >
                <div
                  style={{
                    width: "56px",
                    height: "56px",
                    borderRadius: "18px",
                    background: "var(--ink)",
                    color: "var(--on-ink)",
                    display: "grid",
                    placeItems: "center",
                    margin: "0 auto 14px",
                  }}
                >
                  <Icon name="chat" />
                </div>
                <h3 style={{ fontSize: "18px", fontWeight: 600, color: "var(--text)", marginBottom: "6px" }}>
                  AI Sales Copilot Ready
                </h3>
                <p style={{ fontSize: "13.5px", lineHeight: 1.5 }}>
                  Ask for LinkedIn InMail hooks, objection rebuttals, or discovery call frameworks.
                </p>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: m.sender === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  className={`chat-bubble ${m.sender === "user" ? "user-msg" : "copilot-msg"}`}
                  style={{
                    maxWidth: "80%",
                    borderRadius: "20px",
                    padding: "16px 20px",
                    fontSize: "14px",
                    lineHeight: 1.6,
                    position: "relative",
                  }}
                >
                  <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>

                  {m.sender === "assistant" && (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginTop: "12px",
                        paddingTop: "8px",
                        borderTop: "1px solid var(--line)",
                        fontSize: "11px",
                        color: "var(--muted)",
                      }}
                    >
                      <span>Copilot AI &bull; {m.timestamp}</span>
                      <button
                        type="button"
                        className="copy"
                        style={{ padding: "4px 8px", fontSize: "11px" }}
                        onClick={() => copyToClipboard(m.text)}
                      >
                        Copy script
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: "flex", gap: "10px", alignItems: "center", color: "var(--muted)", fontSize: "13px" }}>
                <i className="spin" style={{ display: "inline-block", width: "14px", height: "14px" }} />
                <span>AI Copilot is synthesizing battlecards…</span>
              </div>
            )}
          </div>

          {/* Input Box */}
          <div className="chat-bar">
            <input
              type="text"
              placeholder="Ask Copilot (e.g., 'Write cold email for a Logistics CEO', 'Handle no budget objection')..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendQuery();
                }
              }}
            />
            <button
              className="btn btn-ink"
              type="button"
              onClick={() => handleSendQuery()}
              disabled={loading || !input.trim()}
            >
              <Icon name="bolt" />
              <span>Ask</span>
            </button>
          </div>
        </div>
      </div>

      {toastMsg && <div className="toast show">{toastMsg}</div>}
    </section>
  );
}
