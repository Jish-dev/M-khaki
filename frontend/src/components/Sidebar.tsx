
import { NavLink } from "react-router-dom";

import {
  Shield,
  X,
} from "lucide-react";

import { navigation } from "../config/navigation";

import usePlatformSettings from
  "../hooks/usePlatformSettings";

// ========================================
// SIDEBAR PROPS
// ========================================

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

// ========================================
// STUDENT SIDEBAR
// ========================================

export default function Sidebar({
  open,
  onClose,
}: SidebarProps) {
  const { branding } = usePlatformSettings();

  return (
    <>

      {/* MOBILE OVERLAY */}

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50 h-dvh w-[260px]
          flex flex-col bg-panel border-r border-white/5
          transition-transform duration-300
          lg:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}
      >

        {/* DYNAMIC BRANDING */}

        <div className="flex items-center gap-3 px-5 py-7">

          <Shield
            size={36}
            className="text-khaki shrink-0"
          />

          <div className="min-w-0 flex-1">

            <h1
              title={branding.applicationName}
              className="font-heading text-2xl font-bold text-khaki leading-none truncate"
            >
              {branding.applicationName}
            </h1>

            {branding.tagline && (
              <p
                title={branding.tagline}
                className="text-[9px] text-muted mt-1 tracking-wider uppercase truncate"
              >
                {branding.tagline}
              </p>
            )}

          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="ml-auto shrink-0 lg:hidden"
          >
            <X size={20} />
          </button>

        </div>

        {/* NAVIGATION */}

        <nav className="flex-1 overflow-y-auto px-3 pb-4">

          <p className="px-3 mb-3 text-[10px] font-semibold tracking-widest text-muted">
            WORKSPACE
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3
                  mb-1 rounded-lg text-[13px]
                  transition-colors
                  ${
                    isActive
                      ? "bg-khaki text-olive font-semibold"
                      : "text-muted hover:bg-military hover:text-cream"
                  }`
                }
              >

                <Icon
                  size={19}
                  strokeWidth={1.8}
                />

                <span>{item.name}</span>

              </NavLink>
            );
          })}

        </nav>

        {/* SIDEBAR FOOTER */}

        <div className="border-t border-white/5 p-5">

          <p className="text-xs font-semibold text-khaki">
            TARGET 2027
          </p>

          <p className="text-[11px] text-muted mt-2 leading-relaxed">
            One Mission. One Dream. One Uniform.
          </p>

        </div>

      </aside>

    </>
  );
}
