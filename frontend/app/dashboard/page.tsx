"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import { auth, tasks } from "@/lib/api";

interface TaskStats {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
}

interface TaskItem {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  created_at: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [recentTasks, setRecentTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const user = auth.getUser();

  useEffect(() => {
    if (!auth.isLoggedIn()) {
      router.push("/");
      return;
    }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [s, t] = await Promise.all([tasks.stats(), tasks.list()]);
      setStats(s);
      setRecentTasks(t.slice(0, 5));
    } catch {
      // If API fails, show empty state
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const priorityConfig: Record<string, { color: string; label: string }> = {
    critical: { color: "var(--accent-rose)", label: "CRITICAL" },
    high: { color: "var(--accent-amber)", label: "HIGH" },
    medium: { color: "var(--accent-indigo)", label: "MEDIUM" },
    low: { color: "var(--accent-emerald)", label: "LOW" },
  };

  const statusConfig: Record<string, { icon: string; label: string; color: string }> = {
    todo: { icon: "○", label: "To Do", color: "var(--text-secondary)" },
    in_progress: { icon: "◐", label: "In Progress", color: "var(--accent-cyan)" },
    done: { icon: "●", label: "Done", color: "var(--accent-emerald)" },
  };

  if (loading) {
    return (
      <AppLayout>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "80vh" }}>
          <div style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>Loading your command center...</div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      {/* ─── Header ────────────────────────────────────── */}
      <div style={{ marginBottom: "36px" }}>
        <h1
          style={{
            fontSize: "1.8rem",
            fontWeight: "800",
            letterSpacing: "-0.02em",
            marginBottom: "8px",
          }}
        >
          {getGreeting()},{" "}
          <span className="gradient-text">{user?.username || "Commander"}</span> 🫡
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
          Here&apos;s your mission status for today.
        </p>
      </div>

      {/* ─── Stat Cards ────────────────────────────────── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "20px",
          marginBottom: "40px",
        }}
      >
        {[
          { label: "Total Tasks", value: stats?.total ?? 0, icon: "📋", color: "var(--accent-indigo)" },
          { label: "To Do", value: stats?.todo ?? 0, icon: "🎯", color: "var(--accent-amber)" },
          { label: "In Progress", value: stats?.in_progress ?? 0, icon: "⚡", color: "var(--accent-cyan)" },
          { label: "Completed", value: stats?.done ?? 0, icon: "✅", color: "var(--accent-emerald)" },
        ].map((stat, i) => (
          <div
            key={i}
            className="glass-card"
            style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "500", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                {stat.label}
              </span>
              <span style={{ fontSize: "1.3rem" }}>{stat.icon}</span>
            </div>
            <div style={{ fontSize: "2rem", fontWeight: "800", color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* ─── Quick Actions ─────────────────────────────── */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "36px", flexWrap: "wrap" }}>
        <button className="btn-primary" onClick={() => router.push("/tasks")} style={{ fontSize: "0.85rem" }}>
          ➕ New Task
        </button>
        <button className="btn-secondary" onClick={() => router.push("/chat")} style={{ fontSize: "0.85rem" }}>
          💬 Chat with Ashwa
        </button>
      </div>

      {/* ─── Recent Tasks ──────────────────────────────── */}
      <div>
        <h2 style={{ fontSize: "1.15rem", fontWeight: "700", marginBottom: "16px" }}>Recent Tasks</h2>
        {recentTasks.length === 0 ? (
          <div
            className="glass-card"
            style={{
              padding: "40px",
              textAlign: "center",
              color: "var(--text-secondary)",
            }}
          >
            <div style={{ fontSize: "2rem", marginBottom: "12px" }}>📋</div>
            <p>No tasks yet. Create your first mission!</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {recentTasks.map((task) => {
              const prio = priorityConfig[task.priority] || priorityConfig.medium;
              const stat = statusConfig[task.status] || statusConfig.todo;
              return (
                <div
                  key={task.id}
                  className="glass-card"
                  style={{
                    padding: "16px 20px",
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                    borderLeft: `3px solid ${prio.color}`,
                    cursor: "pointer",
                  }}
                  onClick={() => router.push("/tasks")}
                >
                  <span style={{ color: stat.color, fontSize: "1rem" }}>{stat.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: "600", fontSize: "0.92rem" }}>{task.title}</div>
                    {task.description && (
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "2px" }}>
                        {task.description.slice(0, 60)}
                        {task.description.length > 60 ? "..." : ""}
                      </div>
                    )}
                  </div>
                  <span
                    className="badge"
                    style={{
                      background: `${prio.color}15`,
                      color: prio.color,
                      fontSize: "0.65rem",
                    }}
                  >
                    {prio.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
