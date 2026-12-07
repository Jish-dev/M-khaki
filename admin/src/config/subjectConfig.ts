import {
  BookOpen,
  Landmark,
  Globe,
  Scale,
  ChartNoAxesCombined,
  FlaskConical,
  Brain,
  Calculator,
  Puzzle,
  Languages,
  Newspaper,
  Shield,
  Atom,
  Laptop,
  Map,
  Leaf,
  HeartPulse,
  GraduationCap,
  Target,
  LibraryBig,
  Lightbulb,
  BookMarked,
  Building2,
  Microscope,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import type {
  SubjectFormData,
  SubjectPriority,
} from "../types/subject";

// ========================================
// AVAILABLE ICONS
// ========================================

export const SUBJECT_ICONS: Record<
  string,
  LucideIcon
> = {
  BookOpen,
  Landmark,
  Globe,
  Scale,
  ChartNoAxesCombined,
  FlaskConical,
  Brain,
  Calculator,
  Puzzle,
  Languages,
  Newspaper,
  Shield,
  Atom,
  Laptop,
  Map,
  Leaf,
  HeartPulse,
  GraduationCap,
  Target,
  LibraryBig,
  Lightbulb,
  BookMarked,
  Building2,
  Microscope,
};

export const getSubjectIcon = (
  name: string
): LucideIcon => {
  return Object.prototype.hasOwnProperty.call(
    SUBJECT_ICONS,
    name
  )
    ? SUBJECT_ICONS[name]
    : BookOpen;
};

// ========================================
// COLOR PRESETS
// ========================================

export const SUBJECT_COLORS = [
  "#C3B091",
  "#7D9B76",
  "#9D9BC4",
  "#D4AD70",
  "#78A9A2",
  "#B9A0C7",
  "#81A5C9",
  "#B8A77C",
  "#8DA8BC",
  "#C99E85",
  "#91AB78",
  "#D98C8C",
  "#82966B",
  "#D9C87E",
  "#82B7D8",
  "#C38FC9",
];

export const getSubjectColor = (
  color: string
) => {
  return /^#[0-9a-fA-F]{6}$/.test(color)
    ? color
    : "#C3B091";
};

// ========================================
// PRIORITY CONFIGURATION
// ========================================

export const PRIORITY_CONFIG: Record<
  SubjectPriority,
  {
    label: string;
    className: string;
  }
> = {
  high: {
    label: "High",
    className:
      "bg-red-500/10 text-red-300 border-red-500/20",
  },

  medium: {
    label: "Medium",
    className:
      "bg-amber-500/10 text-amber-300 border-amber-500/20",
  },

  low: {
    label: "Low",
    className:
      "bg-blue-500/10 text-blue-300 border-blue-500/20",
  },
};

// ========================================
// DEFAULT FORM VALUES
// ========================================

export const DEFAULT_SUBJECT_FORM: SubjectFormData = {
  name: "",
  nameMl: "",
  slug: "",
  description: "",
  icon: "BookOpen",
  color: "#C3B091",
  priority: "medium",
  order: 0,
  isActive: true,
};

// ========================================
// SLUG GENERATOR
// ========================================

export const generateSubjectSlug = (
  value: string
): string => {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};