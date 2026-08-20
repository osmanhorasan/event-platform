"use client";

import { Sidebar } from "@/components/Sidebar";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      <main className="transition-all duration-300" style={{ marginLeft: '16rem' }}>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}