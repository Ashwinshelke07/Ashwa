"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import { auth, chat } from "@/lib/api";

interface ChatMsg {
  id: number;
  role: string;
  content: string;
  mode: string;
  created_at: string;
}

export default function ChatPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"hero" | "strategist">("hero");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!auth.isLoggedIn()) {
      router.push("/");
      return;
    }
    loadHistory();
  }, [mode]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const history = await chat.history(mode);
      setMessages(history);
    } catch {
      setMessages([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMsg = input.trim();
    setInput("");
    setSending(true);

    // Optimistic UI — show user's message immediately
    const tempMsg: ChatMsg = {
      id: Date.now(),
      role: "user",
      content: userMsg,
      mode,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMsg]);

    try {
      const res = await chat.send(userMsg, mode);
      setMessages(res.history);
    } catch {
      // If failed, keep the optimistic message and add error
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: "⚠️ Failed to get response. Please try again.",
          mode,
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const modeConfig = {
    hero: {
      label: "Hero Mode",
      icon: "🔥",
      color: "var(--accent-amber)",
      gradient: "linear-gradient(135deg, #F59E0B, #F43F5E)",
      description: "Motivational. Bold. Empowering.",
    },
    strategist: {
      label: "Strategist Mode",
      icon: "🧠",
      color: "var(--accent-cyan)",
      gradient: "linear-gradient(135deg, #22D3EE, #6366F1)",
      description: "Tactical. Analytical. Precise.",
    },
  };

  const currentMode = modeConfig[mode];

  return (
    <AppLayout>
      <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 64px)" }}>
        {/* ─── Header ──────────────────────────────────── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "20px",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: "800", letterSpacing: "-0.02em" }}>
              {currentMode.icon} {currentMode.label}
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "2px" }}>
              {currentMode.description}
            </p>
          </div>

          {/* Mode Toggle */}
          <div
            style={{
              display: "flex",
              background: "var(--bg-secondary)",
              borderRadius: "var(--radius-full)",
              padding: "4px",
              border: "1px solid var(--border-subtle)",
            }}
          >
            {(["hero", "strategist"] as const).map((m) => {
              const cfg = modeConfig[m];
              const isActive = mode === m;
              return (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  style={{
                    padding: "8px 20px",
                    borderRadius: "var(--radius-full)",
                    border: "none",
                    background: isActive ? cfg.gradient : "transparent",
                    color: isActive ? "white" : "var(--text-secondary)",
                    fontWeight: isActive ? "600" : "400",
                    fontSize: "0.82rem",
                    cursor: "pointer",
                    transition: "all 0.3s",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  {cfg.icon} {cfg.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ─── Message Area ────────────────────────────── */}
        <div
          className="glass-card"
          style={{
            flex: 1,
            overflow: "auto",
            padding: "24px",
            marginBottom: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          {loadingHistory ? (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
              Loading conversation...
            </div>
          ) : messages.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                gap: "16px",
                padding: "40px",
              }}
            >
              <div style={{ fontSize: "3rem" }}>{currentMode.icon}</div>
              <h3 style={{ fontSize: "1.2rem", fontWeight: "700" }}>
                Ready to {mode === "hero" ? "conquer" : "strategize"}?
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", maxWidth: "360px" }}>
                {mode === "hero"
                  ? "Tell me what you're working on and I'll fuel your fire! 🔥"
                  : "Share your challenge and I'll break it down into actionable steps."}
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  style={{
                    display: "flex",
                    justifyContent: isUser ? "flex-end" : "flex-start",
                  }}
                >
                  <div
                    style={{
                      maxWidth: "75%",
                      padding: "14px 18px",
                      borderRadius: isUser
                        ? "var(--radius-lg) var(--radius-lg) 4px var(--radius-lg)"
                        : "var(--radius-lg) var(--radius-lg) var(--radius-lg) 4px",
                      background: isUser
                        ? currentMode.gradient
                        : "var(--bg-secondary)",
                      color: isUser ? "white" : "var(--text-primary)",
                      fontSize: "0.9rem",
                      lineHeight: "1.6",
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                      border: isUser ? "none" : "1px solid var(--border-subtle)",
                    }}
                  >
                    {!isUser && (
                      <div
                        style={{
                          fontSize: "0.7rem",
                          fontWeight: "600",
                          color: currentMode.color,
                          marginBottom: "6px",
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                        }}
                      >
                        {currentMode.icon} ASHWA • {currentMode.label}
                      </div>
                    )}
                    {msg.content}
                  </div>
                </div>
              );
            })
          )}

          {/* Typing indicator */}
          {sending && (
            <div style={{ display: "flex", justifyContent: "flex-start" }}>
              <div
                style={{
                  padding: "14px 18px",
                  borderRadius: "var(--radius-lg) var(--radius-lg) var(--radius-lg) 4px",
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border-subtle)",
                  display: "flex",
                  gap: "6px",
                  alignItems: "center",
                }}
              >
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="animate-float"
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: currentMode.color,
                      opacity: 0.6,
                      animationDelay: `${i * 200}ms`,
                      animationDuration: "1s",
                    }}
                  />
                ))}
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* ─── Input Area ──────────────────────────────── */}
        <form
          onSubmit={handleSend}
          style={{
            display: "flex",
            gap: "12px",
            alignItems: "center",
          }}
        >
          <input
            type="text"
            placeholder={
              mode === "hero"
                ? "What are we conquering today? 🔥"
                : "What challenge needs a strategy? 🧠"
            }
            className="input-field"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending}
            id="chat-input"
            style={{ flex: 1, fontSize: "0.95rem" }}
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "var(--radius-md)",
              border: "none",
              background: input.trim() ? currentMode.gradient : "var(--bg-secondary)",
              color: input.trim() ? "white" : "var(--text-muted)",
              cursor: input.trim() ? "pointer" : "default",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.2rem",
              transition: "all 0.3s",
              flexShrink: 0,
            }}
          >
            ↑
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
