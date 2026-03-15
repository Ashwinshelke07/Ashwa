"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/api";

export default function Home() {
  const router = useRouter();
  const [showAuth, setShowAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect to dashboard
  if (typeof window !== "undefined" && auth.isLoggedIn()) {
    router.push("/dashboard");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isLogin) {
        await auth.login(email, password);
      } else {
        await auth.register(email, username, password);
      }
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg-primary)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* ─── Animated Background Orbs ─────────────────────── */}
      <div
        style={{
          position: "absolute",
          top: "-200px",
          right: "-200px",
          width: "600px",
          height: "600px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
        className="animate-pulse-glow"
      />
      <div
        style={{
          position: "absolute",
          bottom: "-300px",
          left: "-200px",
          width: "700px",
          height: "700px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)",
          filter: "blur(80px)",
        }}
        className="animate-pulse-glow delay-500"
      />
      <div
        style={{
          position: "absolute",
          top: "40%",
          left: "50%",
          width: "400px",
          height: "400px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(34,211,238,0.06) 0%, transparent 70%)",
          filter: "blur(60px)",
          transform: "translateX(-50%)",
        }}
        className="animate-pulse-glow delay-1000"
      />

      {/* ─── Floating Particles ───────────────────────────── */}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="animate-float"
          style={{
            position: "absolute",
            width: `${4 + i * 2}px`,
            height: `${4 + i * 2}px`,
            borderRadius: "50%",
            background: "var(--accent-indigo)",
            opacity: 0.2 + i * 0.05,
            top: `${15 + i * 14}%`,
            left: `${10 + i * 15}%`,
            animationDelay: `${i * 0.7}s`,
            animationDuration: `${3 + i * 0.5}s`,
          }}
        />
      ))}

      {/* ─── Header / Nav ─────────────────────────────────── */}
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          padding: "16px 40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "rgba(6, 7, 10, 0.7)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "8px",
              background: "var(--gradient-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "16px",
              fontWeight: "800",
              color: "white",
            }}
          >
            A
          </div>
          <span
            style={{ fontSize: "1.15rem", fontWeight: "700", letterSpacing: "-0.01em" }}
            className="gradient-text"
          >
            ASHWA
          </span>
        </div>

        <button
          className="btn-primary"
          onClick={() => setShowAuth(true)}
          style={{ padding: "8px 24px", fontSize: "0.85rem" }}
        >
          Get Started
        </button>
      </header>

      {/* ─── Hero Section ─────────────────────────────────── */}
      <section
        style={{
          position: "relative",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          textAlign: "center",
          padding: "0 24px",
        }}
      >
        <div className="animate-slide-up" style={{ opacity: 0 }}>
          <div
            className="badge badge-indigo"
            style={{ marginBottom: "24px", fontSize: "0.8rem" }}
          >
            ⚡ Your Personal AI Command Center
          </div>
        </div>

        <h1
          className="animate-slide-up delay-200"
          style={{
            opacity: 0,
            fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
            fontWeight: "800",
            lineHeight: "1.1",
            letterSpacing: "-0.03em",
            maxWidth: "800px",
            marginBottom: "20px",
          }}
        >
          Meet{" "}
          <span className="gradient-text">ASHWA</span>
          <br />
          Your AI That Leads.
        </h1>

        <p
          className="animate-slide-up delay-300"
          style={{
            opacity: 0,
            fontSize: "1.15rem",
            color: "var(--text-secondary)",
            maxWidth: "540px",
            lineHeight: "1.7",
            marginBottom: "36px",
          }}
        >
          A Jarvis-style assistant that manages your tasks, motivates you
          like a hero, and strategizes your next move with precision.
        </p>

        <div
          className="animate-slide-up delay-400"
          style={{ opacity: 0, display: "flex", gap: "16px", flexWrap: "wrap", justifyContent: "center" }}
        >
          <button className="btn-primary" onClick={() => setShowAuth(true)}>
            🚀 Launch Dashboard
          </button>
          <a href="#features" className="btn-secondary">
            See Features ↓
          </a>
        </div>

        {/* Scroll indicator */}
        <div
          className="animate-float"
          style={{
            position: "absolute",
            bottom: "40px",
            width: "24px",
            height: "40px",
            borderRadius: "12px",
            border: "2px solid var(--border-subtle)",
            display: "flex",
            justifyContent: "center",
            paddingTop: "8px",
          }}
        >
          <div
            style={{
              width: "3px",
              height: "8px",
              borderRadius: "2px",
              background: "var(--accent-indigo)",
              animation: "slide-up 1.5s ease-in-out infinite",
            }}
          />
        </div>
      </section>

      {/* ─── Feature Cards ────────────────────────────────── */}
      <section
        id="features"
        style={{
          position: "relative",
          zIndex: 10,
          padding: "80px 40px 120px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <h2
          style={{
            fontSize: "2.2rem",
            fontWeight: "800",
            letterSpacing: "-0.02em",
            marginBottom: "12px",
            textAlign: "center",
          }}
        >
          Built for{" "}
          <span className="gradient-text">Legends</span>
        </h2>
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: "1.05rem",
            marginBottom: "48px",
            textAlign: "center",
          }}
        >
          Two AI modes. One mission: your success.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "24px",
            maxWidth: "1000px",
            width: "100%",
          }}
        >
          {[
            {
              icon: "🔥",
              title: "Hero Mode",
              desc: "Motivational AI that pushes you past your limits. Bold energy. Vivid language. Maximum drive.",
              color: "var(--accent-amber)",
            },
            {
              icon: "🧠",
              title: "Strategist Mode",
              desc: "Razor-sharp tactical AI. Breaks down problems, weighs trade-offs, and gives you the optimal path.",
              color: "var(--accent-cyan)",
            },
            {
              icon: "✅",
              title: "Task Command",
              desc: "Create, prioritize, and conquer tasks. Track progress with a stunning dashboard.",
              color: "var(--accent-emerald)",
            },
            {
              icon: "📊",
              title: "Smart Dashboard",
              desc: "See your metrics at a glance. Total tasks, completion rate, and what needs your focus now.",
              color: "var(--accent-violet)",
            },
          ].map((card, i) => (
            <div
              key={i}
              className="glass-card"
              style={{
                padding: "32px 28px",
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "var(--radius-md)",
                  background: `${card.color}15`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.4rem",
                }}
              >
                {card.icon}
              </div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: "700" }}>
                {card.title}
              </h3>
              <p
                style={{
                  color: "var(--text-secondary)",
                  fontSize: "0.9rem",
                  lineHeight: "1.6",
                }}
              >
                {card.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Auth Modal ───────────────────────────────────── */}
      {showAuth && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0, 0, 0, 0.6)",
            backdropFilter: "blur(8px)",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAuth(false);
          }}
        >
          <div
            className="glass-card animate-slide-up"
            style={{
              width: "100%",
              maxWidth: "420px",
              padding: "40px 36px",
              margin: "16px",
            }}
          >
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: "700",
                marginBottom: "8px",
                textAlign: "center",
              }}
            >
              {isLogin ? "Welcome Back" : "Create Account"}
            </h2>
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: "0.9rem",
                marginBottom: "28px",
                textAlign: "center",
              }}
            >
              {isLogin
                ? "Sign in to your command center"
                : "Join Ashwa and take control"}
            </p>

            {error && (
              <div
                style={{
                  padding: "10px 14px",
                  background: "rgba(244, 63, 94, 0.1)",
                  border: "1px solid rgba(244, 63, 94, 0.3)",
                  borderRadius: "var(--radius-md)",
                  color: "var(--accent-rose)",
                  fontSize: "0.85rem",
                  marginBottom: "16px",
                }}
              >
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "14px",
              }}
            >
              <input
                type="email"
                placeholder="Email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                id="auth-email"
              />

              {!isLogin && (
                <input
                  type="text"
                  placeholder="Username"
                  className="input-field"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  id="auth-username"
                />
              )}

              <input
                type="password"
                placeholder="Password"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                id="auth-password"
              />

              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
                style={{
                  width: "100%",
                  marginTop: "8px",
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading
                  ? "Please wait..."
                  : isLogin
                  ? "Sign In →"
                  : "Create Account →"}
              </button>
            </form>

            <p
              style={{
                textAlign: "center",
                marginTop: "20px",
                fontSize: "0.85rem",
                color: "var(--text-secondary)",
              }}
            >
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError("");
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--accent-indigo)",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "0.85rem",
                }}
              >
                {isLogin ? "Sign Up" : "Sign In"}
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
