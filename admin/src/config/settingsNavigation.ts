
import {
  Settings2,
  UserRound,
  GraduationCap,
  Target,
  BookOpen,
  Sparkles,
  ShieldCheck,
  Database,
  ClipboardList,
  Activity,
} from "lucide-react";

import type {
  LucideIcon,
} from "lucide-react";

export interface SettingsNavigationItem {
  id: string;
  label: string;
  description: string;
  path: string;
  icon: LucideIcon;
}

export interface SettingsNavigationGroup {
  title: string;
  items: SettingsNavigationItem[];
}

export const settingsNavigation:
  SettingsNavigationGroup[] = [
    {
      title: "PLATFORM",

      items: [
        {
          id: "general",
          label: "General",
          description:
            "Platform identity and regional preferences.",
          path: "/settings/general",
          icon: Settings2,
        },
        {
          id: "admin-account",
          label: "Admin Account",
          description:
            "Manage administrator profile and credentials.",
          path: "/settings/admin-account",
          icon: UserRound,
        },
        {
          id: "student-account",
          label: "Student Account",
          description:
            "Manage student access and account details.",
          path: "/settings/student-account",
          icon: GraduationCap,
        },
      ],
    },

    {
      title: "MISSION & LEARNING",

      items: [
        {
          id: "mission",
          label: "Mission Configuration",
          description:
            "Configure mission duration and study targets.",
          path: "/settings/mission",
          icon: Target,
        },
        {
          id: "learning",
          label: "Learning Settings",
          description:
            "Configure learning preferences and progress.",
          path: "/settings/learning",
          icon: BookOpen,
        },
        {
          id: "mithra",
          label: "Mithra AI",
          description:
            "Manage AI configuration and preferences.",
          path: "/settings/mithra",
          icon: Sparkles,
        },
      ],
    },

    {
      title: "SYSTEM",

      items: [
        {
          id: "security",
          label: "Security",
          description:
            "Authentication and platform security.",
          path: "/settings/security",
          icon: ShieldCheck,
        },
        {
          id: "data",
          label: "Data Management",
          description:
            "Manage backups and platform data.",
          path: "/settings/data",
          icon: Database,
        },
        {
          id: "audit",
          label: "Audit Logs",
          description:
            "Review administrative activity.",
          path: "/settings/audit",
          icon: ClipboardList,
        },
        {
          id: "health",
          label: "System Health",
          description:
            "Monitor application and service status.",
          path: "/settings/health",
          icon: Activity,
        },
      ],
    },
  ];

export const settingsItems =
  settingsNavigation.flatMap(
    (group) => group.items
  );
