import { NavLink } from "react-router-dom";

import {
  X,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import BrandLogo from "../BrandLogo";

import {
  adminNavigation,
  navigationGroups,
} from "../../config/navigation";

import {
  useAuth,
} from "../../hooks/useAuth";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({
  open,
  onClose,
}: SidebarProps) {
  const { user, logout } = useAuth();

  return (
    <>

      {/* MOBILE OVERLAY */}

      {open && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 bottom-0
          w-65 bg-panel
          border-r border-military
          z-50 flex flex-col
          transition-transform duration-300
          lg:translate-x-0
          ${
            open
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >

        {/* BRAND */}

        <div className="px-5 py-6 border-b border-military">

          <div className="flex items-center justify-between">

            <BrandLogo />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="lg:hidden text-muted"
            >
              <X size={20} />
            </button>

          </div>

        </div>

        {/* NAVIGATION */}

        <nav
          aria-label="Admin navigation"
          className="flex-1 overflow-y-auto px-3 py-6 space-y-7"
        >

          {navigationGroups.map(
            (group) => (
              <div key={group}>

                <p className="px-3 mb-3 text-[10px] uppercase font-semibold tracking-[0.17em] text-muted">
                  {group}
                </p>

                <div className="space-y-1">

                  {adminNavigation
                    .filter(
                      (item) =>
                        item.group === group
                    )
                    .map((item) => {
                      const Icon = item.icon;

                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          end={item.path === "/"}
                          onClick={onClose}
                          className={({
                            isActive,
                          }) =>
                            `
                            flex items-center
                            gap-3 px-3 py-3
                            rounded-lg text-sm
                            transition-colors
                            border-l-2
                            ${
                              isActive
                                ? "bg-military text-khaki border-khaki font-medium"
                                : "border-transparent text-muted hover:bg-military/50 hover:text-cream"
                            }
                            `
                          }
                        >

                          <Icon
                            size={19}
                            strokeWidth={1.7}
                          />

                          {item.name}

                        </NavLink>
                      );
                    })}

                </div>

              </div>
            )
          )}

        </nav>

        {/* ADMIN PROFILE */}

        <div className="border-t border-military p-4">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-xl bg-military text-khaki flex items-center justify-center shrink-0">

              <ShieldCheck size={22} />

            </div>

            <div className="flex-1 min-w-0">

              <p className="text-sm font-semibold truncate">
                {user?.name || "Admin"}
              </p>

              <p className="text-xs text-muted">
                Administrator
              </p>

            </div>

            <button
              type="button"
              onClick={logout}
              aria-label="Logout"
              title="Logout"
              className="text-muted hover:text-red-400 p-2"
            >
              <LogOut size={18} />
            </button>

          </div>

        </div>

      </aside>

    </>
  );
}