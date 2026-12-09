
import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  ChevronDown,
  ChevronRight,
  UserRound,
  Settings,
  LogOut,
} from "lucide-react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  AnimatePresence,
  motion,
} from "motion/react";

import {
  useAuth,
} from "../../hooks/useAuth";

import AdminAvatar from "../common/AdminAvatar";

// ========================================
// PROFILE MENU ITEMS
// ========================================

const profileMenuItems = [
  {
    label: "My Account",
    icon: UserRound,
    path: "/settings/admin-account",
  },
  {
    label: "Settings",
    icon: Settings,
    path: "/settings",
  },
];

// ========================================
// ADMIN PROFILE DROPDOWN
// ========================================

export default function AdminProfileDropdown() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    user,
    logout,
  } = useAuth();

  const [isOpen, setIsOpen] =
    useState(false);

  const dropdownRef =
    useRef<HTMLDivElement>(null);

  const triggerRef =
    useRef<HTMLButtonElement>(null);

  const firstItemRef =
    useRef<HTMLButtonElement>(null);

  const adminName =
    user?.name?.trim() || "Administrator";

  // ========================================
  // CLOSE ON ROUTE CHANGE
  // ========================================

  useEffect(() => {
    setIsOpen(false);
  }, [
    location.pathname,
    location.search,
    location.hash,
  ]);

  // ========================================
  // OUTSIDE CLICK & ESCAPE KEY
  // ========================================

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    firstItemRef.current?.focus();

    const handleOutsideClick = (
      event: PointerEvent
    ) => {
      if (
        dropdownRef.current &&
        event.target instanceof Node &&
        !dropdownRef.current.contains(
          event.target
        )
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [isOpen]);

  // ========================================
  // NAVIGATION
  // ========================================

  const handleNavigation = (
    path: string
  ) => {
    setIsOpen(false);
    triggerRef.current?.focus();

    navigate(path);
  };

  // ========================================
  // LOGOUT
  // ========================================

  const handleLogout = () => {
    setIsOpen(false);

    logout();

    navigate("/login", {
      replace: true,
    });
  };

  return (
    <div
      ref={dropdownRef}
      className="relative shrink-0"
      onBlur={(event) => {
        const nextTarget =
          event.relatedTarget;

        if (
          nextTarget instanceof Node &&
          !event.currentTarget.contains(
            nextTarget
          )
        ) {
          setIsOpen(false);
        }
      }}
    >
      {/* ========================================
          PROFILE TRIGGER
      ======================================== */}

      <button
        ref={triggerRef}
        type="button"
        onClick={() =>
          setIsOpen((previous) => !previous)
        }
        aria-label="Admin account options"
        aria-expanded={isOpen}
        aria-controls={
          isOpen
            ? "admin-profile-dropdown"
            : undefined
        }
        className={`
          flex items-center gap-2.5
          rounded-xl
          p-1.5
          text-left
          transition-colors
          focus-visible:outline-2
          focus-visible:outline-khaki
          ${
            isOpen
              ? "bg-military/60"
              : "hover:bg-military/40"
          }
        `}
      >
        <AdminAvatar size="md" />

        <div className="hidden min-w-0 sm:block">

          <p
            className="
              max-w-30 lg:max-w-40
              truncate
              text-sm
              font-semibold
              text-cream
            "
          >
            {adminName}
          </p>

          <p className="mt-0.5 text-[11px] text-muted">
            Administrator
          </p>

        </div>

        <ChevronDown
          size={15}
          className={`
            shrink-0
            text-muted
            transition-transform
            duration-200
            ${isOpen ? "rotate-180" : ""}
          `}
        />
      </button>

      {/* ========================================
          MINIMAL DROPDOWN
      ======================================== */}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="admin-profile-dropdown"
            role="region"
            aria-label="Admin account options"
            initial={{
              opacity: 0,
              y: -5,
              scale: 0.98,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: -5,
              scale: 0.98,
            }}
            transition={{
              duration: 0.15,
            }}
            className="
              absolute right-0 top-full
              z-50 mt-2
              w-52
              max-w-[calc(100vw-2rem)]
              origin-top-right
              overflow-hidden
              rounded-xl
              border border-military
              bg-panel
              shadow-xl
              shadow-black/30
            "
          >
            {/* NAVIGATION ITEMS */}

            <div className="space-y-1 p-1.5">

              {profileMenuItems.map(
                (item, index) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.label}
                      ref={
                        index === 0
                          ? firstItemRef
                          : undefined
                      }
                      type="button"
                      onClick={() =>
                        handleNavigation(
                          item.path
                        )
                      }
                      className="
                        group
                        flex w-full
                        items-center gap-3
                        rounded-lg
                        px-3 py-2.5
                        text-left
                        transition-colors
                        hover:bg-military/50
                        focus-visible:bg-military/50
                        focus-visible:outline-2
                        focus-visible:outline-khaki
                      "
                    >
                      <Icon
                        size={17}
                        className="shrink-0 text-khaki"
                      />

                      <span
                        className="
                          flex-1
                          text-sm
                          font-medium
                          text-cream
                        "
                      >
                        {item.label}
                      </span>

                      <ChevronRight
                        size={13}
                        className="
                          shrink-0
                          text-muted
                          transition-transform
                          group-hover:translate-x-0.5
                        "
                      />

                    </button>
                  );
                }
              )}

            </div>

            {/* SIGN OUT */}

            <div className="border-t border-military p-1.5">

              <button
                type="button"
                onClick={handleLogout}
                className="
                  flex w-full
                  items-center gap-3
                  rounded-lg
                  px-3 py-2.5
                  text-left
                  text-red-400
                  transition-colors
                  hover:bg-red-500/10
                  focus-visible:outline-2
                  focus-visible:outline-red-400
                "
              >
                <LogOut size={17} />

                <span className="text-sm font-medium">
                  Sign Out
                </span>

              </button>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
