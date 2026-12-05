import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  Target,
  BrainCircuit,
} from "lucide-react";

const mobileNavigation = [
  {
    name: "Home",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Mission",
    path: "/mission",
    icon: CalendarDays,
  },
  {
    name: "Study",
    path: "/knowledge",
    icon: BookOpen,
  },
  {
    name: "Tests",
    path: "/battle",
    icon: Target,
  },
  {
    name: "Mithra",
    path: "/mithra",
    icon: BrainCircuit,
  },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 flex justify-around border-t border-white/10 bg-panel px-2 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden">

      {mobileNavigation.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 text-[10px]
              ${
                isActive
                  ? "text-khaki font-semibold"
                  : "text-muted"
              }`
            }
          >
            <Icon size={21} />
            <span>{item.name}</span>
          </NavLink>
        );
      })}

    </nav>
  );
}