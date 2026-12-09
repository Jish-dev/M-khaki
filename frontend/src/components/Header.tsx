
import {
  Menu,
  UserRound,
} from "lucide-react";

import {
  useLocation,
  Link,
} from "react-router-dom";

import { navigation } from "../config/navigation";

import usePlatformSettings from
  "../hooks/usePlatformSettings";

// ========================================
// HEADER PROPS
// ========================================

interface HeaderProps {
  onMenuClick: () => void;
}

// ========================================
// STUDENT HEADER
// ========================================

export default function Header({
  onMenuClick,
}: HeaderProps) {
  const location = useLocation();

  const { branding } = usePlatformSettings();

  // ========================================
  // DYNAMIC PAGE TITLE
  // ========================================

  const pageTitle =
    navigation.find(
      (item) =>
        item.path === location.pathname
    )?.name || branding.applicationName;

  return (
    <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between border-b border-white/5 bg-olive/95 px-4 backdrop-blur-xl md:px-7">

      {/* LEFT SECTION */}

      <div className="flex items-center gap-3 min-w-0 flex-1">

        {/* MOBILE MENU */}

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="lg:hidden p-2 text-khaki shrink-0"
        >
          <Menu size={24} />
        </button>

        {/* PAGE INFORMATION */}

        <div className="min-w-0">

          <h2
            title={pageTitle}
            className="text-base md:text-lg font-semibold truncate"
          >
            {pageTitle}
          </h2>

          {/* DYNAMIC PLATFORM DESCRIPTION */}

          {branding.description && (
            <p
              title={branding.description}
              className="hidden sm:block text-xs text-muted mt-1 truncate"
            >
              {branding.description}
            </p>
          )}

        </div>

      </div>

      {/* PROFILE SETTINGS */}

      <Link
        to="/settings"
        aria-label="Profile settings"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-military text-khaki shrink-0 ml-3"
      >
        <UserRound size={19} />
      </Link>

    </header>
  );
}
