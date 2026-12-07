import {
  Menu,
  ChevronRight,
  ShieldCheck,
  LogOut,
} from "lucide-react";

import {
  useLocation,
} from "react-router-dom";

import {
  adminNavigation,
} from "../../config/navigation";

import {
  useAuth,
} from "../../hooks/useAuth";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({
  onMenuClick,
}: HeaderProps) {
  const location = useLocation();

  const {
    user,
    logout,
  } = useAuth();

  const currentPage =
    adminNavigation.find(
      (item) =>
        item.path === location.pathname
    )?.name || "Control Room";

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
    <header className="sticky top-0 z-30 h-18 bg-olive/95 backdrop-blur-xl border-b border-military flex items-center justify-between px-4 md:px-8">

      <div className="flex items-center gap-3">

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="lg:hidden p-2 rounded-lg border border-military text-khaki"
        >
          <Menu size={21} />
        </button>

        <div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-muted">

            Control Room

            <ChevronRight size={12} />

            <span className="text-khaki">
              {currentPage}
            </span>

          </div>

          <h2 className="text-base font-semibold sm:mt-1">
            {currentPage}
          </h2>

        </div>

      </div>

      <div className="flex items-center gap-4">

        <p className="hidden xl:block text-xs text-muted">
          {today}
        </p>

        <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg bg-panel border border-military">

          <ShieldCheck
            size={15}
            className="text-khaki"
          />

          <span className="text-xs text-khaki">
            Admin Access
          </span>

        </div>

        <div
          title={user?.name}
          className="w-9 h-9 rounded-xl bg-military border border-khaki/20 flex items-center justify-center text-khaki font-bold"
        >
          {user?.name?.charAt(0).toUpperCase() || "A"}
        </div>

        <button
          type="button"
          onClick={logout}
          title="Logout"
          aria-label="Logout"
          className="text-muted hover:text-red-400"
        >
          <LogOut size={18} />
        </button>

      </div>

    </header>
  );
}