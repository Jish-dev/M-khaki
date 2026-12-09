import {
  LayoutDashboard,
  BookOpen,
  Layers3,
  FilePenLine,
  ShieldCheck,
  Bot,
  LibraryBig,
  Settings,
  FileJson
} from "lucide-react";

export const adminNavigation = [
  {
    name: "Overview",
    path: "/",
    icon: LayoutDashboard,
    group: "Command",
  },

  {
    name: "Subjects",
    path: "/subjects",
    icon: BookOpen,
    group: "Content Management",
  },

  {
    name: "Topics",
    path: "/topics",
    icon: Layers3,
    group: "Content Management",
  },

  {
    name: "Lesson Studio",
    path: "/lessons",
    icon: FilePenLine,
    group: "Content Management",
  },

  {
    name: "Bulk Import",
    path: "/bulk-import",
    icon: FileJson,
    group: "Content Management",
  },

  {
    name: "Verification",
    path: "/verification",
    icon: ShieldCheck,
    group: "Content Management",
  },

  {
    name: "Mithra AI",
    path: "/mithra",
    icon: Bot,
    group: "Intelligence",
  },

  {
    name: "Source Library",
    path: "/sources",
    icon: LibraryBig,
    group: "Intelligence",
  },

  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
    group: "System",
  },
];

export const navigationGroups = [
  "Command",
  "Content Management",
  "Intelligence",
  "System",
];