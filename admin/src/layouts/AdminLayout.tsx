import { useState } from "react";

import { Outlet } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";

import Header from "../components/layout/Header";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  return (
    <div className="min-h-screen bg-olive text-cream">

      <Sidebar
        open={sidebarOpen}
        onClose={() =>
          setSidebarOpen(false)
        }
      />

      <div className="lg:ml-65 min-h-screen flex flex-col">

        <Header
          onMenuClick={() =>
            setSidebarOpen(true)
          }
        />

        <main className="flex-1 min-w-0 p-4 md:p-8">

          <Outlet />

        </main>

        <footer className="px-4 md:px-8 py-5 border-t border-military flex flex-wrap items-center justify-between gap-2">

          <p className="text-xs text-muted">
            MISSION KHAKI — Admin Control Room
          </p>

          <p className="text-[10px] tracking-widest text-khaki/70">
            DISCIPLINE • DEDICATION • SUCCESS
          </p>

        </footer>

      </div>

    </div>
  );
}