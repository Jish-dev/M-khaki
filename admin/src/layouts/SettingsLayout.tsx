
import {
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  Settings,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

import {
  motion,
} from "motion/react";

import SettingsSidebar from "../components/settings/SettingsSidebar";

import {
  settingsItems,
} from "../config/settingsNavigation";

// ========================================
// CUSTOM SECTION HEADER ROUTES
// ========================================

const CUSTOM_HEADER_ROUTES = new Set([
  "/settings/admin-account",
  "/settings/student-account",
  "/settings/mission",
  "/settings/learning",
  "/settings/mithra",
  "/settings/security",
  "/settings/data",
  "/settings/audit",
]);
// ========================================
// SETTINGS LAYOUT
// ========================================

export default function SettingsLayout() {
  const location = useLocation();

  // ========================================
  // NORMALIZE CURRENT PATH
  // ========================================

  const currentPath =
    location.pathname.replace(/\/+$/, "") ||
    "/";

  // ========================================
  // ACTIVE SETTINGS ITEM
  // ========================================

  const activeItem =
    settingsItems.find(
      (item) =>
        item.path === currentPath
    ) ?? settingsItems[0];

  // ========================================
  // SECTION HEADER VISIBILITY
  // ========================================

  const hideSectionHeader =
    CUSTOM_HEADER_ROUTES.has(
      currentPath
    );

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 pb-8">

      {/* ==================================
          PAGE HEADER
      ================================== */}

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.15em] text-[#9CA394]">
            <span>System</span>

            <ChevronRight size={11} />

            <span className="text-[#C3B091]">
              Configuration
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden h-14 w-14 items-center justify-center rounded-2xl border border-[#C3B091]/15 bg-[#C3B091]/10 sm:flex">
              <Settings
                size={27}
                strokeWidth={1.6}
                className="text-[#C3B091]"
              />
            </div>

            <div>
              <h1 className="font-heading text-4xl font-semibold leading-none tracking-wide text-[#F5F1E7] sm:text-5xl">
                SYSTEM SETTINGS
              </h1>

              <p className="mt-2 text-sm text-[#9CA394]">
                Manage and configure your
                Mission Khaki platform.
              </p>
            </div>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg border border-[#829B72]/15 bg-[#829B72]/5 px-3 py-2">
          <ShieldCheck
            size={15}
            className="text-[#829B72]"
          />

          <span className="text-xs font-medium text-[#829B72]">
            Admin Access
          </span>
        </div>
      </header>

      <div className="h-px bg-white/[0.07]" />

      {/* ==================================
          SETTINGS GRID
      ================================== */}

      <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[245px_minmax(0,1fr)] xl:grid-cols-[265px_minmax(0,1fr)]">

        {/* SETTINGS SIDEBAR */}

        <SettingsSidebar />

        {/* SETTINGS CONTENT */}

        <main className="min-w-0 space-y-5">

          {/* ==============================
              SECTION HEADER
          ============================== */}

          {!hideSectionHeader && activeItem && (
            <div>
              <h2 className="font-heading text-3xl font-semibold tracking-wide text-[#F5F1E7]">
                {activeItem.label}
              </h2>

              <p className="mt-1 text-sm text-[#9CA394]">
                {activeItem.description}
              </p>
            </div>
          )}

          {/* ==============================
              NESTED SETTINGS PAGE
          ============================== */}

          <motion.div
            key={currentPath}
            initial={{
              opacity: 0,
              y: 5,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.18,
            }}
            className="min-w-0"
          >
            <Outlet />
          </motion.div>

        </main>
      </div>
    </div>
  );
}
