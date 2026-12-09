
import {
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  ChevronRight,
  ChevronDown,
  Settings2,
} from "lucide-react";

import {
  settingsNavigation,
  settingsItems,
} from "../../config/settingsNavigation";

export default function SettingsSidebar() {
  const location = useLocation();

  const navigate = useNavigate();

  const activePath =
    settingsItems.find(
      (item) =>
        location.pathname === item.path
    )?.path ?? "/settings/general";

  return (
    <>
      {/* MOBILE NAVIGATION */}

      <div className="relative lg:hidden">
        <Settings2
          size={17}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#C3B091]"
        />

        <select
          aria-label="Settings navigation"
          value={activePath}
          onChange={(event) =>
            navigate(event.target.value)
          }
          className="
            w-full appearance-none rounded-xl
            border border-white/10
            bg-[#20271E] py-3.5 pl-11 pr-10
            text-sm text-[#F5F1E7]
            outline-none
            focus:border-[#C3B091]/50
          "
        >
          {settingsNavigation.map(
            (group) => (
              <optgroup
                key={group.title}
                label={group.title}
              >
                {group.items.map(
                  (item) => (
                    <option
                      key={item.id}
                      value={item.path}
                    >
                      {item.label}
                    </option>
                  )
                )}
              </optgroup>
            )
          )}
        </select>

        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#9CA394]"
        />
      </div>

      {/* DESKTOP NAVIGATION */}

      <aside
        className="
          hidden h-fit rounded-2xl
          border border-white/[0.07]
          bg-[#20271E] p-3
          lg:block
        "
      >
        <div className="px-3 pb-4 pt-2">
          <p className="font-heading text-xl font-semibold tracking-wide text-[#F5F1E7]">
            CONFIGURATION
          </p>

          <p className="mt-1 text-xs text-[#9CA394]">
            Platform control panel
          </p>
        </div>

        <nav
          aria-label="Settings sections"
          className="space-y-6"
        >
          {settingsNavigation.map(
            (group) => (
              <div key={group.title}>
                <p className="mb-2 px-3 text-[10px] font-semibold tracking-[0.16em] text-[#9CA394]/70">
                  {group.title}
                </p>

                <div className="space-y-1">
                  {group.items.map(
                    (item) => {
                      const Icon = item.icon;

                      return (
                        <NavLink
                          key={item.id}
                          to={item.path}
                          end
                          className={({
                            isActive,
                          }) =>
                            `
                            group flex items-center
                            gap-3 rounded-lg
                            border px-3 py-3
                            text-[13px] font-medium
                            transition-colors
                            ${
                              isActive
                                ? `
                                  border-[#C3B091]/15
                                  bg-[#C3B091]/10
                                  text-[#C3B091]
                                `
                                : `
                                  border-transparent
                                  text-[#9CA394]
                                  hover:bg-white/[0.04]
                                  hover:text-[#F5F1E7]
                                `
                            }
                          `
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <Icon
                                size={17}
                                strokeWidth={1.8}
                                className="shrink-0"
                              />

                              <span className="flex-1">
                                {item.label}
                              </span>

                              <ChevronRight
                                size={14}
                                className={
                                  isActive
                                    ? "opacity-100"
                                    : "opacity-0 group-hover:opacity-50"
                                }
                              />
                            </>
                          )}
                        </NavLink>
                      );
                    }
                  )}
                </div>
              </div>
            )
          )}
        </nav>
      </aside>
    </>
  );
}
