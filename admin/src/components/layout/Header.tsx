
import {
  Menu,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

import {
  useLocation,
} from "react-router-dom";

import {
  adminNavigation,
} from "../../config/navigation";

import AdminProfileDropdown from "./AdminProfileDropdown";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({
  onMenuClick,
}: HeaderProps) {
  const location = useLocation();

  // ========================================
  // CURRENT PAGE
  // ========================================

  const currentPage =
    adminNavigation.find(
      (item) =>
        item.path === location.pathname
    )?.name ||
    (
      location.pathname.startsWith(
        "/settings/"
      )
        ? "Settings"
        : "Control Room"
    );

  // ========================================
  // CURRENT DATE
  // ========================================

  const today = new Intl.DateTimeFormat(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }
  ).format(new Date());

  return (
    <header
      className="
        sticky top-0 z-30
        h-18
        bg-olive/95
        backdrop-blur-xl
        border-b border-military
        flex items-center
        justify-between
        gap-3
        px-4 md:px-8
      "
    >
      {/* ========================================
          LEFT SECTION
      ======================================== */}

      <div className="flex min-w-0 items-center gap-3">

        {/* MOBILE NAVIGATION */}

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="
            lg:hidden
            shrink-0
            p-2
            rounded-lg
            border border-military
            text-khaki
          "
        >
          <Menu size={21} />
        </button>

        {/* PAGE INFORMATION */}

        <div className="min-w-0">

          <div
            className="
              hidden sm:flex
              items-center gap-2
              text-xs text-muted
            "
          >
            Control Room

            <ChevronRight
              size={12}
              className="shrink-0"
            />

            <span className="truncate text-khaki">
              {currentPage}
            </span>

          </div>

          <h2
            className="
              truncate
              text-base
              font-semibold
              sm:mt-1
            "
          >
            {currentPage}
          </h2>

        </div>

      </div>

      {/* ========================================
          RIGHT SECTION
      ======================================== */}

      <div
        className="
          flex shrink-0
          items-center
          gap-3 md:gap-4
        "
      >
        {/* CURRENT DATE */}

        <p className="hidden xl:block text-xs text-muted">
          {today}
        </p>

        {/* ADMIN ACCESS BADGE */}

        <div
          className="
            hidden md:flex
            items-center gap-2
            px-3 py-2
            rounded-lg
            bg-panel
            border border-military
          "
        >
          <ShieldCheck
            size={15}
            className="text-khaki"
          />

          <span className="text-xs text-khaki">
            Admin Access
          </span>

        </div>

        {/* VERTICAL DIVIDER */}

        <div
          className="
            hidden md:block
            h-8 w-px
            bg-military
          "
        />

        {/* ADMIN PROFILE DROPDOWN */}

        <AdminProfileDropdown />

      </div>

    </header>
  );
}
