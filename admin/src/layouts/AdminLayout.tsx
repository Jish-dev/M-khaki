import {
  useState,
  useLayoutEffect,
} from "react";

import {
  Outlet,
  useLocation,
} from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";

import Header from "../components/layout/Header";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const { pathname } = useLocation();

  // ========================================
  // GLOBAL SCROLL TO TOP
  // ========================================

  useLayoutEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname]);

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

        {/* MAIN CONTENT */}

        <main className="flex-1 min-w-0 p-4 md:p-8">

          <Outlet />

        </main>

        {/* FOOTER */}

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