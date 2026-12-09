import {
  useState,
  useEffect,
} from "react";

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
  AnimatePresence,
  motion,
} from "motion/react";

import {
  settingsNavigation,
  settingsItems,
} from "../../config/settingsNavigation";

// ========================================
// SETTINGS SIDEBAR
// ========================================

export default function SettingsSidebar() {
  const location = useLocation();

  const navigate = useNavigate();

  // ========================================
  // ACTIVE NAVIGATION
  // ========================================

  const pathname =
    location.pathname.replace(/\/+$/, "");

  const activePath =
    settingsItems.find(
      (item) =>
        pathname === item.path
    )?.path ?? "/settings/general";

  const activeGroup =
    settingsNavigation.find(
      (group) =>
        group.items.some(
          (item) =>
            item.path === activePath
        )
    )?.title ??
    settingsNavigation[0]?.title ??
    "";

  // ========================================
  // ACCORDION STATE
  // ========================================

  const [expandedGroup, setExpandedGroup] =
    useState<string | null>(activeGroup);

  // Automatically open the group
  // containing the current page.

  useEffect(() => {
    setExpandedGroup(activeGroup);
  }, [activeGroup, activePath]);

  // ========================================
  // TOGGLE GROUP
  // ========================================

  const toggleGroup = (
    title: string
  ) => {
    setExpandedGroup(
      (previous) =>
        previous === title
          ? null
          : title
    );
  };

  return (
    <>

      {/* ========================================
          MOBILE NAVIGATION
      ======================================== */}

      <div className="relative lg:hidden">

        <Settings2
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C3B091]"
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
            bg-[#20271E] py-3 pl-10 pr-10
            text-base text-[#F5F1E7]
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
          size={15}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9CA394]"
        />

      </div>

      {/* ========================================
          DESKTOP NAVIGATION
      ======================================== */}

      <aside
        className="
    sticky top-24
    hidden h-fit self-start
    max-h-[calc(100dvh-7rem)]
    overflow-y-auto
    overscroll-contain
    rounded-xl
    border border-white/[0.07]
    bg-[#20271E]
    p-2.5
    lg:block
    [scrollbar-width:thin]
    [scrollbar-color:#35402D_transparent]
  "
      >

        {/* ========================================
            SIDEBAR HEADER
        ======================================== */}

        <div className="px-2.5 pb-3 pt-2">

          <div className="flex items-center gap-2">

            <Settings2
              size={18}
              strokeWidth={1.8}
              className="shrink-0 text-[#C3B091]"
            />

            <p className="font-heading text-2xl font-bold tracking-wide text-[#F5F1E7]">
              CONFIGURATION
            </p>

          </div>

          <p className="mt-1.5 text-sm text-[#9CA394]">
            Platform control panel
          </p>

        </div>

        <div className="mb-2 h-px bg-white/[0.06]" />

        {/* ========================================
            NAVIGATION GROUPS
        ======================================== */}

        <nav
          aria-label="Settings sections"
          className="space-y-1"
        >

          {settingsNavigation.map(
            (group, groupIndex) => {
              const isExpanded =
                expandedGroup === group.title;

              const isActiveGroup =
                activeGroup === group.title;

              const panelId =
                `settings-group-${groupIndex}`;

              return (
                <div key={group.title}>

                  {/* GROUP HEADER */}

                  <button
                    type="button"
                    onClick={() => toggleGroup(group.title)}
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    className={`
    flex w-full min-h-11 items-center
    justify-between gap-2
    rounded-lg px-3 py-3
    text-left transition-colors
    focus-visible:outline
    focus-visible:outline-1
    focus-visible:outline-[#C3B091]
    ${isActiveGroup
                        ? "bg-[#C3B091]/5 text-[#F5F1E7]"
                        : "text-[#D0D5CB] hover:bg-white/[0.04]"
                      }
  `}
                  >
                    <span className="flex items-center gap-2.5">

                      <span
                        className={`
        h-1.5 w-1.5 shrink-0 rounded-full
        ${isActiveGroup
                            ? "bg-[#C3B091]"
                            : "bg-[#9CA394]/40"
                          }
      `}
                      />

                      <span className="text-xs font-semibold uppercase tracking-[0.08em]">
                        {group.title}
                      </span>

                    </span>

                    <ChevronDown
                      size={17}
                      strokeWidth={2}
                      className={`
                      shrink-0 text-[#C3B091]
                      transition-transform duration-200
                      ${isExpanded
                          ? "rotate-0"
                          : "-rotate-90"
                        }
                        `}
                    />
                  </button>
                  {/* GROUP CONTENT */}

                  <div id={panelId}>

                    <AnimatePresence
                      initial={false}
                    >

                      {isExpanded && (
                        <motion.div
                          initial={{
                            height: 0,
                            opacity: 0,
                          }}
                          animate={{
                            height: "auto",
                            opacity: 1,
                          }}
                          exit={{
                            height: 0,
                            opacity: 0,
                          }}
                          transition={{
                            duration: 0.18,
                            ease: "easeInOut",
                          }}
                          className="overflow-hidden"
                        >

                          <div className="ml-3 mt-1.5 space-y-1 border-l border-white/10 pb-2 pl-2">

                            {group.items.map(
                              (item) => {
                                const Icon =
                                  item.icon;

                                return (
                                  <NavLink
                                    key={item.id}
                                    to={item.path}
                                    end
                                    className={({
                                      isActive,
                                    }) =>
                                      `
                                      group flex min-h-10
                                      items-center gap-2.5
                                      rounded-lg border
                                      px-3 py-2.5
                                      text-sm font-medium
                                      transition-colors
                                      ${isActive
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

                                    {({
                                      isActive,
                                    }) => (
                                      <>

                                        <Icon
                                          size={18}
                                          strokeWidth={1.8}
                                          className="shrink-0"
                                        />

                                        <span className="min-w-0 flex-1 leading-relaxed">
                                          {item.label}
                                        </span>

                                        <ChevronRight
                                          size={14}
                                          className={`
                                            shrink-0
                                            ${isActive
                                              ? "opacity-100"
                                              : "opacity-0 group-hover:opacity-50"
                                            }
                                          `}
                                        />

                                      </>
                                    )}

                                  </NavLink>
                                );
                              }
                            )}

                          </div>

                        </motion.div>
                      )}

                    </AnimatePresence>

                  </div>

                </div>
              );
            }
          )}

        </nav>

      </aside>

    </>
  );
}