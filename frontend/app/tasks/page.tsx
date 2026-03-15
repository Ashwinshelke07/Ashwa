"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import { auth, tasks } from "@/lib/api";

interface TaskItem {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

const PRIORITIES = ["low", "medium", "high", "critical"];
const STATUSES = ["todo", "in_progress", "done"];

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

export default function TasksPage() {
  const router = useRouter();
  const [taskList, setTaskList] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");

  // Filter
  const [filterStatus, setFilterStatus] = useState<string>("");

  useEffect(() => {
    if (!auth.isLoggedIn()) {
      router.push("/");
      return;
    }
    loadTasks();
  }, [filterStatus]);

  const loadTasks = async () => {
    try {
      const data = await tasks.list(filterStatus || undefined);
      setTaskList(data);
    } catch {
      // fail silently
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await tasks.create(title, description || undefined, priority);
      setTitle("");
      setDescription("");
      setPriority("medium");
      setShowForm(false);
      loadTasks();
    } catch {
      // fail silently
    }
  };

  const handleStatusToggle = async (task: TaskItem) => {
    const nextStatus: Record<string, string> = {
      todo: "in_progress",
      in_progress: "done",
      done: "todo",
    };
    try {
      await tasks.update(task.id, { status: nextStatus[task.status] || "todo" });
      loadTasks();
    } catch {
      // fail silently
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await tasks.delete(id);
      loadTasks();
    } catch {
      // fail silently
    }
  };

  return (
    <AppLayout>
      {/* ─── Header ────────────────────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "28px", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: "800", letterSpacing: "-0.02em" }}>
            Task Command <span className="gradient-text">Center</span>
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "4px" }}>
            {taskList.length} missions on your radar
          </p>
        </div>
        <button className="btn-primary" onClick={() => { setShowForm(!showForm); setEditingTask(null); }} style={{ fontSize: "0.85rem" }}>
          {showForm ? "✕ Cancel" : "➕ New Task"}
        </button>
      </div>

      {/* ─── Filters ───────────────────────────────────── */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", flexWrap: "wrap" }}>
        <button
          className={filterStatus === "" ? "btn-primary" : "btn-secondary"}
          onClick={() => setFilterStatus("")}
          style={{ fontSize: "0.8rem", padding: "6px 16px" }}
        >
          All
        </button>
        {STATUSES.map((s) => {
          const cfg = statusConfig[s];
          return (
            <button
              key={s}
              className={filterStatus === s ? "btn-primary" : "btn-secondary"}
              onClick={() => setFilterStatus(s)}
              style={{ fontSize: "0.8rem", padding: "6px 16px" }}
            >
              {cfg.icon} {cfg.label}
            </button>
          );
        })}
      </div>

      {/* ─── Create Form ───────────────────────────────── */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="glass-card"
          style={{ padding: "24px", marginBottom: "24px", display: "flex", flexDirection: "column", gap: "14px" }}
        >
          <input
            type="text"
            placeholder="What's the mission?"
            className="input-field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
            id="task-title"
            style={{ fontSize: "1rem", fontWeight: "600" }}
          />
          <textarea
            placeholder="Details (optional)"
            className="input-field"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            id="task-description"
            rows={2}
            style={{ resize: "vertical", minHeight: "60px" }}
          />
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Priority:</span>
            {PRIORITIES.map((p) => {
              const cfg = priorityConfig[p];
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  style={{
                    padding: "4px 12px",
                    borderRadius: "var(--radius-full)",
                    fontSize: "0.75rem",
                    fontWeight: "600",
                    background: priority === p ? `${cfg.color}25` : "transparent",
                    color: priority === p ? cfg.color : "var(--text-muted)",
                    border: `1px solid ${priority === p ? cfg.color : "var(--border-subtle)"}`,
                    cursor: "pointer",
                    transition: "all 0.2s",
                    textTransform: "uppercase",
                  }}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>
          <button type="submit" className="btn-primary" style={{ alignSelf: "flex-start", fontSize: "0.85rem" }}>
            🚀 Create Task
          </button>
        </form>
      )}

      {/* ─── Task List ─────────────────────────────────── */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "var(--text-secondary)" }}>
          Loading tasks...
        </div>
      ) : taskList.length === 0 ? (
        <div className="glass-card" style={{ padding: "60px", textAlign: "center" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "16px" }}>🎯</div>
          <h3 style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "8px" }}>No missions yet</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Create your first task to get started!</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {taskList.map((task) => {
            const prio = priorityConfig[task.priority] || priorityConfig.medium;
            const stat = statusConfig[task.status] || statusConfig.todo;
            return (
              <div
                key={task.id}
                className="glass-card"
                style={{
                  padding: "18px 22px",
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  borderLeft: `3px solid ${prio.color}`,
                  opacity: task.status === "done" ? 0.6 : 1,
                }}
              >
                {/* Status toggle */}
                <button
                  onClick={() => handleStatusToggle(task)}
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    border: `2px solid ${stat.color}`,
                    background: task.status === "done" ? stat.color : "transparent",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.2s",
                    flexShrink: 0,
                    color: "white",
                    fontSize: "0.7rem",
                  }}
                  title={`Click to cycle: ${stat.label}`}
                >
                  {task.status === "done" && "✓"}
                  {task.status === "in_progress" && (
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: stat.color }} />
                  )}
                </button>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: "600",
                      fontSize: "0.92rem",
                      textDecoration: task.status === "done" ? "line-through" : "none",
                    }}
                  >
                    {task.title}
                  </div>
                  {task.description && (
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "3px" }}>
                      {task.description.slice(0, 80)}{task.description.length > 80 ? "..." : ""}
                    </div>
                  )}
                </div>

                {/* Priority badge */}
                <span
                  className="badge"
                  style={{ background: `${prio.color}15`, color: prio.color, fontSize: "0.6rem", flexShrink: 0 }}
                >
                  {prio.label}
                </span>

                {/* Delete button */}
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(task.id); }}
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "var(--radius-sm)",
                    border: "none",
                    background: "transparent",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.2s",
                    flexShrink: 0,
                    fontSize: "0.85rem",
                  }}
                  title="Delete task"
                >
                  🗑
                </button>
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
