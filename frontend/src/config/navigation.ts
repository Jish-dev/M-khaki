import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  Target,
  BrainCircuit,
  Newspaper,
  Dumbbell,
  Layers,
  ChartNoAxesCombined,
  Trophy,
  Settings,
} from "lucide-react";

export const navigation = [
  {
    name: "Command Centre",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Mission 150",
    path: "/mission",
    icon: CalendarDays,
  },
  {
    name: "Knowledge Base",
    path: "/knowledge",
    icon: BookOpen,
  },
  {
    name: "Battle Ground",
    path: "/battle",
    icon: Target,
  },
  {
    name: "Mithra AI",
    path: "/mithra",
    icon: BrainCircuit,
  },
  {
    name: "Daily Intel",
    path: "/intel",
    icon: Newspaper,
  },
  {
    name: "Physical Academy",
    path: "/physical",
    icon: Dumbbell,
  },
  {
    name: "Revision Hub",
    path: "/revision",
    icon: Layers,
  },
  {
    name: "Mission Report",
    path: "/reports",
    icon: ChartNoAxesCombined,
  },
  {
    name: "Rank Tracker",
    path: "/rank",
    icon: Trophy,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
  },
];