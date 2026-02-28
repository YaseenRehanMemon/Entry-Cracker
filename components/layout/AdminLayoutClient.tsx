"use client";

import { useState } from "react";
import AdminSidebar from "@/components/layout/AdminSidebar";
import Topbar from "@/components/layout/Topbar";

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-surface-primary">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64">
        <Topbar
          breadcrumb="Admin Panel"
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="px-5 lg:px-8 py-6 max-w-[1120px] mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
