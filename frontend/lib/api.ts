/**
 * Centralized API client for the Ashwa backend.
 * Handles auth token management, base URL, and error handling.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

// ─── Token Management ────────────────────────────────────
function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("ashwa_token");
}

function setToken(token: string) {
  localStorage.setItem("ashwa_token", token);
}

function removeToken() {
  localStorage.removeItem("ashwa_token");
}

function getUser() {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("ashwa_user");
  return raw ? JSON.parse(raw) : null;
}

function setUser(user: any) {
  localStorage.setItem("ashwa_user", JSON.stringify(user));
}

function removeUser() {
  localStorage.removeItem("ashwa_user");
}

// ─── Fetch Wrapper ───────────────────────────────────────
async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    removeToken();
    removeUser();
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || "Something went wrong");
  }

  if (res.status === 204) return null;
  return res.json();
}

// ─── Auth API ────────────────────────────────────────────
export const auth = {
  register: async (email: string, username: string, password: string) => {
    const data = await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, username, password }),
    });
    setToken(data.access_token);
    setUser(data.user);
    return data;
  },

  login: async (email: string, password: string) => {
    const data = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setToken(data.access_token);
    setUser(data.user);
    return data;
  },

  me: () => apiFetch("/api/auth/me"),

  logout: () => {
    removeToken();
    removeUser();
  },

  isLoggedIn: () => !!getToken(),
  getUser,
};

// ─── Tasks API ───────────────────────────────────────────
export const tasks = {
  list: (status?: string, priority?: string, search?: string, sort?: string) => {
    const params = new URLSearchParams();
    if (status) params.set("status_filter", status);
    if (priority) params.set("priority_filter", priority);
    if (search) params.set("search_query", search);
    if (sort) params.set("sort_by", sort);
    const qs = params.toString();
    return apiFetch(`/api/tasks/${qs ? `?${qs}` : ""}`);
  },

  create: (title: string, description?: string, priority?: string, due_date?: string) =>
    apiFetch("/api/tasks/", {
      method: "POST",
      body: JSON.stringify({ title, description, priority, due_date }),
    }),

  get: (id: number) => apiFetch(`/api/tasks/${id}`),

  update: (id: number, data: Record<string, any>) =>
    apiFetch(`/api/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    apiFetch(`/api/tasks/${id}`, { method: "DELETE" }),

  stats: () => apiFetch("/api/tasks/stats"),
};

// ─── Chat API ────────────────────────────────────────────
export const chat = {
  send: (message: string, mode: string = "hero") =>
    apiFetch("/api/chat/", {
      method: "POST",
      body: JSON.stringify({ message, mode }),
    }),

  history: (mode?: string) => {
    const qs = mode ? `?mode=${mode}` : "";
    return apiFetch(`/api/chat/history${qs}`);
  },
};
