"use client";

import Sidebar from "@/components/Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main
        style={{
          marginLeft: "260px",
          flex: 1,
          padding: "32px 40px",
          minHeight: "100vh",
          background: "var(--bg-primary)",
        }}
      >
        {children}
      </main>
    </div>
  );
}
