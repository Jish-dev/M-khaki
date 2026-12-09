import {
  CalendarDays,
  Clock3,
  BookOpen,
  Flame,
  ArrowUpRight,
  ArrowRight,
  BrainCircuit,
  Target,
  Newspaper,
  Dumbbell,
  Circle,
  Shield,
  CheckCircle2,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { Link } from "react-router-dom";
import { motion } from "motion/react";

import useDashboard from "../hooks/useDashboard";
import usePlatformSettings from "../hooks/usePlatformSettings";
import { formatPlatformDate } from "../utils/platformDate";

import {
  getSubjectName,
  formatDuration,
} from "../utils/dashboardHelpers";

// ========================================
// MALAYALAM SUBJECT NAMES
// ========================================

const SUBJECT_NAMES_ML: Record<string, string> = {
  history: "ചരിത്രം",
  geography: "ഭൂമിശാസ്ത്രം",
  constitution: "ഇന്ത്യൻ ഭരണഘടന",
  economics: "സാമ്പത്തികശാസ്ത്രം",
  science: "ശാസ്ത്രം",
  gk: "പൊതുവിജ്ഞാനം",
  mathematics: "ഗണിതം",
  "mental-ability": "മാനസികശേഷി",
  english: "ഇംഗ്ലീഷ്",
  malayalam: "മലയാളം",
  "current-affairs": "ആനുകാലികം",
  "special-topics": "പ്രത്യേക വിഷയങ്ങൾ",
  revision: "ആവർത്തനം",
  "mock-test": "മാതൃകാ പരീക്ഷ",
};

const getSubjectNameMl = (subject: string) => {
  return SUBJECT_NAMES_ML[subject] ?? getSubjectName(subject);
};

// ========================================
// QUICK ACTIONS
// ========================================

const quickActions = [
  {
    name: "Knowledge Base",
    description: "പഠന ക്ലാസുകൾ",
    path: "/knowledge",
    icon: BookOpen,
  },
  {
    name: "Battle Ground",
    description: "പരിശീലന പരീക്ഷകൾ",
    path: "/battle",
    icon: Target,
  },
  {
    name: "Daily Intel",
    description: "ആനുകാലിക വിവരങ്ങൾ",
    path: "/intel",
    icon: Newspaper,
  },
  {
    name: "Physical Academy",
    description: "ശാരീരിക പരിശീലനം",
    path: "/physical",
    icon: Dumbbell,
  },
];

// ========================================
// DASHBOARD COMPONENT
// ========================================

export default function Dashboard() {

  const { branding, regional } = usePlatformSettings();

  const formatDashboardDate = (value: string | number | Date | null | undefined) =>
    formatPlatformDate(value, regional.dateFormat, regional.timezone);

  const {
    todayPlan,
    calendar,
    overview,
    dailyProgress,
    subjects,
    tasks,
    isPreview,
    loading,
    refreshing,
    error,
    refresh,
  } = useDashboard();

  // ======================================
  // DYNAMIC STATISTICS
  // ======================================

  const stats = [
    {
      label: "Mission Day",
      value: calendar
        ? `${calendar.hasStarted ? calendar.currentDay : 0} / ${calendar.totalDays}`
        : "—",
      icon: CalendarDays,
    },
    {
      label: "Study Today",
      value:
        dailyProgress && !isPreview
          ? `${formatDuration(dailyProgress.completedMinutes)} / ${formatDuration(dailyProgress.targetMinutes)}`
          : calendar && isPreview
            ? "—"
            : "—",
      icon: Clock3,
    },
    {
      label: "Mission Progress",
      value: overview
        ? `${overview.overallPercentage}%`
        : "—",
      icon: BookOpen,
    },
    {
      label: "Study Streak",
      value: overview
        ? `${overview.currentStreak} Days`
        : "—",
      icon: Flame,
    },
  ];

  const missionStatus = calendar
    ? calendar.status === "upcoming"
      ? `MISSION BEGINS ${formatDashboardDate(calendar.startDate).toUpperCase()}`
      : calendar.status === "ended"
        ? "MISSION SCHEDULE COMPLETED"
        : `MISSION ACTIVE • DAY ${String(calendar.currentDay).padStart(2, "0")} OF ${calendar.totalDays}`
    : `${branding.applicationName.toUpperCase()} • TARGET 2027`;

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >

      {/* ==================================
          HERO SECTION
      ================================== */}

      <section className="relative overflow-hidden rounded-2xl border border-khaki/10 bg-military p-6 md:p-9">

        <Shield
          size={260}
          strokeWidth={0.6}
          className="pointer-events-none absolute -right-10 -top-8 text-khaki/10"
        />

        <div className="relative z-10">

          <div className="flex items-center justify-between gap-3">

            <p className="min-w-0 wrap-break-word text-[10px] font-semibold tracking-[0.2em] text-khaki">
              {branding.applicationName.toUpperCase()} • TARGET 2027
            </p>

            <button
              type="button"
              onClick={() => void refresh()}
              disabled={loading || refreshing}
              aria-label="Refresh dashboard"
              title="Refresh dashboard"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-khaki/20 bg-olive/20 text-khaki transition hover:bg-olive/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={
                  loading || refreshing
                    ? "animate-spin"
                    : ""
                }
              />
            </button>

          </div>

          <h1 className="mt-3 font-heading text-4xl font-bold md:text-6xl">
            Your mission starts here.
          </h1>

          {branding.taglineMl && (
            <p className="mt-3 font-malayalam text-sm leading-relaxed text-cream/80">
              {branding.taglineMl}
            </p>
          )}

          <p className="mt-2 text-sm text-cream/60">
            {overview
              ? `${overview.totalDays} Days. ${overview.totalHours} Hours. One Dream.`
              : "150 Days. 600 Hours. One Dream."}
          </p>

          <Link
            to="/mission"
            className="mt-6 inline-flex items-center gap-3 rounded-lg bg-khaki px-5 py-3 text-sm font-semibold text-olive transition hover:brightness-110"
          >
            {calendar?.status === "active"
              ? "Continue Learning"
              : "View Mission"}

            <ArrowRight size={17} />
          </Link>

          <p className="mt-4 text-[10px] tracking-wider text-khaki">
            {missionStatus}
          </p>

        </div>

      </section>

      {/* ==================================
          API ERROR
      ================================== */}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4"
        >

          <AlertCircle
            size={20}
            className="shrink-0 text-red-400"
          />

          <div className="min-w-0 flex-1">

            <p className="text-sm font-medium text-red-300">
              Unable to refresh dashboard
            </p>

            <p className="mt-1 text-xs text-red-300/70">
              {error}
            </p>

            {overview && (
              <p className="mt-1 text-xs text-muted">
                Showing previously loaded data.
              </p>
            )}

          </div>

          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading || refreshing}
            className="flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-xs text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={refreshing ? "animate-spin" : ""}
            />

            Retry
          </button>

        </div>
      )}

      {/* ==================================
          STATISTICS
      ================================== */}

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">

        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <article
              key={item.label}
              className="rounded-xl border border-white/5 bg-panel p-4 md:p-5"
            >

              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-military text-khaki">

                <Icon size={20} />

              </div>

              {loading ? (

                <div className="h-7 w-24 animate-pulse rounded-md bg-military" />

              ) : (

                <h3 className="text-xl font-bold md:text-2xl">
                  {item.value}
                </h3>

              )}

              <p className="mt-2 text-xs text-muted">
                {item.label}
              </p>

            </article>
          );
        })}

      </section>

      {/* ==================================
          STUDY PLAN & SUBJECT PROGRESS
      ================================== */}

      <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">

        {/* DAILY STUDY PLAN */}

        <article className="rounded-2xl border border-white/5 bg-panel p-5">

          <div className="mb-5 flex items-center justify-between gap-3">

            <div>

              <h2 className="font-semibold">

                {todayPlan
                  ? `Day ${String(todayPlan.day).padStart(2, "0")} Study Plan`
                  : "Daily Study Plan"}

              </h2>

              <p className="mt-1 text-xs text-muted">

                {todayPlan
                  ? `${formatDashboardDate(todayPlan.date)} • ${formatDuration(todayPlan.targetMinutes)}`
                  : loading
                    ? "Loading study objectives..."
                    : "Study plan unavailable"}

              </p>

              {isPreview && (
                <p className="mt-2 text-[10px] font-medium uppercase tracking-wider text-khaki">
                  {calendar?.hasEnded
                    ? "Final day preview"
                    : "Upcoming mission preview"}
                </p>
              )}

            </div>

            <Link
              to="/mission"
              className="shrink-0 text-xs font-medium text-khaki"
            >
              View Plan
            </Link>

          </div>

          {/* DAILY PROGRESS */}

          {dailyProgress && (
            <div className="mb-5 rounded-xl border border-white/5 bg-olive/50 p-3">

              <div className="mb-3 flex items-center justify-between">

                <span className="text-xs text-muted">
                  Daily Progress
                </span>

                <span className="text-xs font-semibold text-khaki">
                  {dailyProgress.percentage}%
                </span>

              </div>

              <div
                role="progressbar"
                aria-label="Daily study progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={dailyProgress.percentage}
                className="h-1.5 overflow-hidden rounded-full bg-military"
              >

                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${dailyProgress.percentage}%`,
                  }}
                  transition={{ duration: 0.5 }}
                  className="h-full rounded-full bg-khaki"
                />

              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted">

                <span>
                  {dailyProgress.completedTasks} /{" "}
                  {dailyProgress.totalTasks} tasks completed
                </span>

                <span>
                  {formatDuration(dailyProgress.remainingMinutes)} remaining
                </span>

              </div>

            </div>
          )}

          {/* STUDY TASKS */}

          <div className="space-y-3">

            {loading ? (

              Array.from({ length: 5 }).map((_, index) => (

                <div
                  key={index}
                  className="flex animate-pulse items-center gap-3 rounded-xl border border-white/5 bg-olive/50 p-3"
                >

                  <div className="h-5 w-5 shrink-0 rounded-full bg-military" />

                  <div className="flex-1 space-y-2">

                    <div className="h-3 w-28 rounded bg-military" />

                    <div className="h-2 w-40 max-w-full rounded bg-military" />

                  </div>

                  <div className="h-3 w-10 rounded bg-military" />

                </div>

              ))

            ) : tasks.length > 0 ? (

              tasks.map((item) => (

                <div
                  key={item._id}
                  className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${
                    item.completed
                      ? "border-green-500/15 bg-green-500/5"
                      : "border-white/5 bg-olive/50"
                  }`}
                >

                  {item.completed ? (

                    <CheckCircle2
                      size={19}
                      className="shrink-0 text-green-400"
                    />

                  ) : (

                    <Circle
                      size={19}
                      className="shrink-0 text-khaki/60"
                    />

                  )}

                  <div className="min-w-0 flex-1">

                    <h3
                      className={`font-malayalam text-sm font-medium ${
                        item.completed
                          ? "text-muted"
                          : ""
                      }`}
                    >
                      {getSubjectNameMl(item.subject)}
                    </h3>

                    <p
                      className={`mt-1 break-words font-malayalam text-[11px] leading-relaxed text-muted ${
                        item.completed
                          ? "line-through"
                          : ""
                      }`}
                    >
                      {item.topic}
                    </p>

                  </div>

                  <span
                    className={`shrink-0 text-[11px] ${
                      item.completed
                        ? "text-green-400"
                        : "text-khaki"
                    }`}
                  >
                    {item.duration} min
                  </span>

                </div>

              ))

            ) : (

              <div className="rounded-xl border border-white/5 bg-olive/50 p-6 text-center">

                <BookOpen
                  size={28}
                  className="mx-auto mb-3 text-khaki/50"
                />

                <p className="text-sm text-muted">
                  No study objectives available.
                </p>

              </div>

            )}

          </div>

          {/* DAILY COMPLETION MESSAGE */}

          {!isPreview && dailyProgress?.isCompleted && (

            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/5 p-4"
            >

              <CheckCircle2
                size={24}
                className="shrink-0 text-green-400"
              />

              <div>

                <h3 className="text-sm font-semibold text-green-400">
                  Daily Mission Accomplished
                </h3>

                <p className="mt-1 font-malayalam text-[11px] leading-relaxed text-muted">
                  ഇന്നത്തെ പഠനലക്ഷ്യങ്ങൾ പൂർത്തിയാക്കി.
                  ലക്ഷ്യത്തിലേക്ക് ഒരു പടി കൂടി.
                </p>

              </div>

            </motion.div>

          )}

        </article>

        {/* ==================================
            SUBJECT PROGRESS
        ================================== */}

        <article className="rounded-2xl border border-white/5 bg-panel p-5">

          <div className="mb-6 flex items-center justify-between">

            <h2 className="font-semibold">
              Subject Progress
            </h2>

            <Link
              to="/reports"
              className="text-khaki"
              aria-label="View mission report"
            >
              <ArrowUpRight size={18} />
            </Link>

          </div>

          <div className="space-y-5">

            {loading ? (

              Array.from({ length: 8 }).map((_, index) => (

                <div
                  key={index}
                  className="animate-pulse space-y-2"
                >

                  <div className="flex justify-between">

                    <div className="h-3 w-24 rounded bg-military" />

                    <div className="h-3 w-8 rounded bg-military" />

                  </div>

                  <div className="h-1.5 rounded-full bg-military" />

                </div>

              ))

            ) : subjects.length > 0 ? (

              subjects.map((subject) => (

                <div key={subject.subject}>

                  <div className="mb-2 flex justify-between gap-2 text-xs">

                    <span className="font-malayalam">
                      {getSubjectNameMl(subject.subject)}
                    </span>

                    <span className="text-muted">
                      {subject.percentage}%
                    </span>

                  </div>

                  <div
                    role="progressbar"
                    aria-label={`${getSubjectName(subject.subject)} progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={subject.percentage}
                    className="h-1.5 overflow-hidden rounded-full bg-military"
                  >

                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${subject.percentage}%`,
                      }}
                      transition={{ duration: 0.6 }}
                      className="h-full rounded-full bg-khaki"
                    />

                  </div>

                </div>

              ))

            ) : (

              <div className="py-6 text-center text-xs text-muted">
                Subject progress unavailable.
              </div>

            )}

          </div>

          {/* OVERALL STUDY HOURS */}

          {overview && (

            <div className="mt-6 border-t border-white/5 pt-5">

              <div className="mb-3 flex items-center gap-2">

                <Clock3
                  size={15}
                  className="text-khaki"
                />

                <span className="text-xs font-medium">
                  Total Study Hours
                </span>

              </div>

              <div className="flex items-end justify-between gap-2">

                <h3 className="text-xl font-bold text-khaki">
                  {overview.completedHours}h
                </h3>

                <span className="text-xs text-muted">
                  / {overview.totalHours}h
                </span>

              </div>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-military">

                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${overview.overallPercentage}%`,
                  }}
                  transition={{ duration: 0.6 }}
                  className="h-full rounded-full bg-khaki"
                />

              </div>

              <p className="mt-3 text-[10px] text-muted">
                {overview.completedDays} of {overview.totalDays} days completed
              </p>

            </div>

          )}

        </article>

      </section>

      {/* ==================================
          QUICK ACTIONS
      ================================== */}

      <section>

        <h2 className="mb-4 font-semibold">
          Quick Access
        </h2>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">

          {quickActions.map((item) => {
            const Icon = item.icon;

            return (

              <Link
                key={item.path}
                to={item.path}
                className="group rounded-xl border border-white/5 bg-panel p-4 transition hover:border-khaki/30 hover:bg-military"
              >

                <div className="mb-4 flex items-center justify-between">

                  <Icon
                    size={25}
                    className="text-khaki"
                  />

                  <ArrowUpRight
                    size={15}
                    className="text-muted transition group-hover:text-khaki"
                  />

                </div>

                <h3 className="text-sm font-semibold">
                  {item.name}
                </h3>

                <p className="mt-2 font-malayalam text-xs leading-relaxed text-muted">
                  {item.description}
                </p>

              </Link>

            );
          })}

        </div>

      </section>

      {/* ==================================
          MITHRA AI
      ================================== */}

      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-khaki/15 bg-military p-5 md:p-6">

        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-khaki text-olive">

          <BrainCircuit size={30} />

        </div>

        <div className="min-w-[150px] flex-1">

          <h2 className="text-lg font-semibold">
            Mithra AI
          </h2>

          <p className="mt-1 font-malayalam text-xs leading-relaxed text-cream/70">
            നിങ്ങളുടെ സ്വന്തം PSC അധ്യാപകൻ
          </p>

        </div>

        <Link
          to="/mithra"
          className="flex items-center gap-2 rounded-lg bg-khaki px-4 py-3 text-xs font-semibold text-olive"
        >

          Ask Mithra

          <ArrowRight size={16} />

        </Link>

      </section>

      {/* ==================================
          REFRESH STATUS
      ================================== */}

      {refreshing && (

        <div
          role="status"
          className="flex items-center justify-center gap-2 text-xs text-muted"
        >

          <LoaderCircle
            size={14}
            className="animate-spin text-khaki"
          />

          Synchronizing mission data...

        </div>

      )}

      {/* ==================================
          FOOTER
      ================================== */}

      <footer className="py-3 text-center text-[10px] tracking-widest text-muted">
        ONE MISSION. ONE DREAM. ONE UNIFORM.
      </footer>

    </motion.div>
  );
}