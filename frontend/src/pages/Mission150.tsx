import {
  useEffect,
  useState,
  useCallback,
} from "react";

import { motion } from "motion/react";

import {
  Shield,
  Target,
  CalendarDays,
  Clock3,
  Flame,
  ChevronLeft,
  ChevronRight,
  Check,
  CheckCircle2,
  Circle,
  BookOpen,
  Brain,
  Landmark,
  Globe,
  Scale,
  Calculator,
  Languages,
  FlaskConical,
  Newspaper,
  Puzzle,
  ChartNoAxesCombined,
  ClipboardList,
  NotebookPen,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Save,
  Trophy,
  CalendarCheck,
} from "lucide-react";

import type {
  LucideIcon,
} from "lucide-react";

import axios from "axios";

import usePlatformSettings from "../hooks/usePlatformSettings";
import { formatPlatformDate } from "../utils/platformDate";

import {
  getMissionPlans,
  getMissionProgress,
  updateTaskStatus,
  updateStudyNotes,
} from "../services/missionService";

import type {
  StudyPlan,
  StudyTask,
  MissionProgress,
  MissionCalendar,
} from "../types/mission";

// ========================================
// CONFIGURATION
// ========================================

const PHASES = [
  {
    id: 1,
    name: "Foundation",
    nameMl: "അടിസ്ഥാന പഠനം",
    start: 1,
    end: 30,
  },
  {
    id: 2,
    name: "Knowledge Building",
    nameMl: "വിശദമായ പഠനം",
    start: 31,
    end: 60,
  },
  {
    id: 3,
    name: "Syllabus Completion",
    nameMl: "സിലബസ് പൂർത്തിയാക്കൽ",
    start: 61,
    end: 90,
  },
  {
    id: 4,
    name: "Exam Preparation",
    nameMl: "പരീക്ഷാ പരിശീലനം",
    start: 91,
    end: 120,
  },
  {
    id: 5,
    name: "Final Mission",
    nameMl: "അന്തിമ പരിശീലനം",
    start: 121,
    end: 150,
  },
];

const SUBJECT_META: Record<
  string,
  {
    name: string;
    icon: LucideIcon;
    color: string;
  }
> = {
  history: {
    name: "History",
    icon: Landmark,
    color: "#C3B091",
  },

  geography: {
    name: "Geography",
    icon: Globe,
    color: "#7D9B76",
  },

  constitution: {
    name: "Indian Constitution",
    icon: Scale,
    color: "#9D9BC4",
  },

  economics: {
    name: "Economics",
    icon: ChartNoAxesCombined,
    color: "#D4AD70",
  },

  science: {
    name: "Science",
    icon: FlaskConical,
    color: "#78A9A2",
  },

  gk: {
    name: "General Knowledge",
    icon: Brain,
    color: "#B9A0C7",
  },

  mathematics: {
    name: "Mathematics",
    icon: Calculator,
    color: "#81A5C9",
  },

  "mental-ability": {
    name: "Mental Ability",
    icon: Puzzle,
    color: "#B8A77C",
  },

  english: {
    name: "English",
    icon: Languages,
    color: "#8DA8BC",
  },

  malayalam: {
    name: "Malayalam",
    icon: BookOpen,
    color: "#C99E85",
  },

  "current-affairs": {
    name: "Current Affairs",
    icon: Newspaper,
    color: "#91AB78",
  },

  "special-topics": {
    name: "Special Topics",
    icon: Shield,
    color: "#C3B091",
  },

  revision: {
    name: "Revision",
    icon: RefreshCw,
    color: "#C3B091",
  },

  "mock-test": {
    name: "Mock Test",
    icon: ClipboardList,
    color: "#D4AD70",
  },
};

const TASK_LABELS = {
  study: "Study",
  revision: "Revision",
  mcq: "Practice",
  mock: "Mock Test",
};

// ========================================
// HELPERS
// ========================================

const formatDuration = (
  minutes: number
) => {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  if (hours === 0) {
    return `${remaining}m`;
  }

  return remaining
    ? `${hours}h ${remaining}m`
    : `${hours}h`;
};

const getErrorMessage = (
  error: unknown
): string => {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      "Unable to connect to Mission API."
    );
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong.";
};

// ========================================
// STAT CARD
// ========================================

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  detail: string;
}

function StatCard({
  icon: Icon,
  label,
  value,
  detail,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#20271E] p-4 sm:p-5">

      <div className="mb-4 flex items-center justify-between">

        <div className="rounded-xl bg-[#C3B091]/10 p-2.5">

          <Icon
            size={19}
            className="text-[#C3B091]"
          />

        </div>

        <span className="text-[10px] uppercase tracking-widest text-[#9CA394]">
          Mission
        </span>

      </div>

      <p className="text-xs text-[#9CA394]">
        {label}
      </p>

      <h3 className="mt-1 text-2xl font-bold tracking-tight text-[#F5F1E7] sm:text-3xl">
        {value}
      </h3>

      <p className="mt-2 text-[11px] text-[#9CA394]">
        {detail}
      </p>

    </div>
  );
}

// ========================================
// TASK CARD
// ========================================

interface TaskCardProps {
  task: StudyTask;
  index: number;
  disabled: boolean;
  updating: boolean;
  onToggle: () => void;
}

function TaskCard({
  task,
  index,
  disabled,
  updating,
  onToggle,
}: TaskCardProps) {
  const meta = SUBJECT_META[task.subject] ?? {
    name: task.subject,
    icon: BookOpen,
    color: "#C3B091",
  };

  const Icon = meta.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.2,
        delay: index * 0.035,
      }}
      className={`group flex items-center gap-3 rounded-xl border p-3 transition-colors sm:gap-4 sm:p-4 ${
        task.completed
          ? "border-[#82966B]/25 bg-[#82966B]/[0.07]"
          : "border-white/[0.06] bg-[#161B15]/60 hover:border-[#C3B091]/25"
      }`}
    >

      {/* SUBJECT ICON */}

      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12"
        style={{
          backgroundColor: `${meta.color}15`,
          color: meta.color,
        }}
      >

        <Icon size={20} />

      </div>

      {/* TASK DETAILS */}

      <div className="min-w-0 flex-1">

        <div className="mb-1 flex flex-wrap items-center gap-2">

          <span
            className="text-[10px] font-semibold uppercase tracking-wider"
            style={{
              color: meta.color,
            }}
          >
            {meta.name}
          </span>

          <span className="rounded bg-white/[0.05] px-1.5 py-0.5 text-[9px] text-[#9CA394]">
            {TASK_LABELS[task.type]}
          </span>

        </div>

        <h4
          className={`break-words font-malayalam text-sm font-medium leading-relaxed sm:text-base ${
            task.completed
              ? "text-[#9CA394] line-through"
              : "text-[#F5F1E7]"
          }`}
        >
          {task.topic}
        </h4>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-[#9CA394]">

          <Clock3 size={12} />

          {formatDuration(task.duration)}

        </div>

      </div>

      {/* COMPLETE BUTTON */}

      <button
        type="button"
        disabled={disabled}
        onClick={onToggle}
        aria-label={
          task.completed
            ? `Undo ${task.topic}`
            : `Complete ${task.topic}`
        }
        aria-pressed={task.completed}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
          task.completed
            ? "border-[#82966B] bg-[#82966B] text-[#161B15]"
            : "border-white/15 text-[#9CA394] hover:border-[#C3B091] hover:text-[#C3B091]"
        }`}
      >

        {updating ? (
          <LoaderCircle
            size={17}
            className="animate-spin"
          />
        ) : task.completed ? (
          <Check size={19} strokeWidth={3} />
        ) : (
          <Circle size={17} />
        )}

      </button>

    </motion.div>
  );
}

// ========================================
// MAIN COMPONENT
// ========================================

export default function Mission150() {

  const { branding, regional } = usePlatformSettings();

  const formatDate = (date: string) =>
    formatPlatformDate(date, regional.dateFormat, regional.timezone);

  const [plans, setPlans] =
    useState<StudyPlan[]>([]);

  const [progress, setProgress] =
    useState<MissionProgress | null>(null);

  const [calendar, setCalendar] =
    useState<MissionCalendar | null>(null);

  const [selectedPhase, setSelectedPhase] =
    useState(1);

  const [selectedDay, setSelectedDay] =
    useState(1);

  const [notes, setNotes] = useState("");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [updatingTask, setUpdatingTask] =
    useState<string | null>(null);

  const [savingNotes, setSavingNotes] =
    useState(false);

  const [refreshing, setRefreshing] =
    useState(false);

  // ======================================
  // DERIVED VALUES
  // ======================================

  const selectedPlan = plans.find(
    (plan) => plan.day === selectedDay
  );

  const phasePlans = plans.filter(
    (plan) => plan.phase === selectedPhase
  );

  const currentPhase =
    PHASES.find(
      (phase) => phase.id === selectedPhase
    ) ?? PHASES[0];

  const phaseProgress =
    progress?.phases.find(
      (phase) => phase.phase === selectedPhase
    );

  const overview = progress?.overview;

  const dailyProgress =
    selectedPlan?.progress;

  const busy =
    updatingTask !== null ||
    savingNotes ||
    refreshing;

  const notesChanged =
    notes !== (selectedPlan?.notes ?? "");

  // ======================================
  // INITIAL LOAD
  // ======================================

  const loadMission = useCallback(
    async () => {
      try {
        setLoading(true);
        setError("");

        const [
          planResponse,
          progressResponse,
        ] = await Promise.all([
          getMissionPlans(),
          getMissionProgress(),
        ]);

        setPlans(planResponse.data);

        setCalendar(planResponse.calendar);

        setProgress(progressResponse.data);

        const initialDay =
          planResponse.calendar.currentDay;

        const initialPlan =
          planResponse.data.find(
            (plan) => plan.day === initialDay
          );

        setSelectedDay(initialDay);

        setSelectedPhase(
          initialPlan?.phase ??
            Math.ceil(initialDay / 30)
        );

        setNotes(initialPlan?.notes ?? "");

      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadMission();
  }, [loadMission]);

  // ======================================
  // NOTICE AUTO DISMISS
  // ======================================

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(
      () => setNotice(""),
      3500
    );

    return () => window.clearTimeout(timer);
  }, [notice]);

  // ======================================
  // REFRESH PROGRESS
  // ======================================

  const refreshProgress = async () => {
    try {
      const response =
        await getMissionProgress();

      setProgress(response.data);

      setCalendar(response.data.calendar);

    } catch {
      setNotice(
        "Changes saved. Overall progress refresh failed."
      );
    }
  };

  // ======================================
  // UPDATE LOCAL PLAN
  // ======================================

  const replacePlan = (
    updatedPlan: StudyPlan
  ) => {
    setPlans((previous) =>
      previous.map((plan) =>
        plan.day === updatedPlan.day
          ? updatedPlan
          : plan
      )
    );
  };

  // ======================================
  // SELECT DAY
  // ======================================

  const selectDay = (day: number) => {
    if (busy || day < 1 || day > 150) {
      return;
    }

    const plan = plans.find(
      (item) => item.day === day
    );

    if (!plan) return;

    if (
      day !== selectedDay &&
      notesChanged &&
      !window.confirm(
        "You have unsaved notes. Discard changes?"
      )
    ) {
      return;
    }

    setSelectedDay(day);

    setSelectedPhase(plan.phase);

    setNotes(plan.notes ?? "");

    setError("");

    setNotice("");
  };

  // ======================================
  // SELECT PHASE
  // ======================================

  const selectPhase = (
    phaseId: number
  ) => {
    const phase = PHASES.find(
      (item) => item.id === phaseId
    );

    if (!phase) return;

    selectDay(phase.start);
  };

  // ======================================
  // COMPLETE / UNDO TASK
  // ======================================

  const handleToggleTask = async (
    task: StudyTask
  ) => {
    if (!selectedPlan || busy) return;

    const day = selectedPlan.day;

    try {
      setUpdatingTask(task._id);

      setError("");

      setNotice("");

      const response =
        await updateTaskStatus(
          day,
          task._id,
          !task.completed
        );

      replacePlan(response.data);

      setNotice(
        response.data.progress.isCompleted
          ? "Daily mission completed!"
          : task.completed
            ? "Task marked as incomplete."
            : "Task completed successfully."
      );

      await refreshProgress();

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingTask(null);
    }
  };

  // ======================================
  // SAVE NOTES
  // ======================================

  const handleSaveNotes = async () => {
    if (
      !selectedPlan ||
      busy ||
      !notesChanged
    ) {
      return;
    }

    try {
      setSavingNotes(true);

      setError("");

      const response =
        await updateStudyNotes(
          selectedPlan.day,
          notes
        );

      replacePlan(response.data);

      setNotes(response.data.notes ?? "");

      setNotice("Study notes saved.");

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingNotes(false);
    }
  };

  // ======================================
  // REFRESH ALL DATA
  // ======================================

  const handleRefresh = async () => {
    if (busy) return;

    if (
      notesChanged &&
      !window.confirm(
        "Refresh and discard unsaved notes?"
      )
    ) {
      return;
    }

    try {
      setRefreshing(true);

      setError("");

      const [
        planResponse,
        progressResponse,
      ] = await Promise.all([
        getMissionPlans(),
        getMissionProgress(),
      ]);

      setPlans(planResponse.data);

      setProgress(progressResponse.data);

      setCalendar(planResponse.calendar);

      const plan = planResponse.data.find(
        (item) => item.day === selectedDay
      );

      setNotes(plan?.notes ?? "");

      setNotice("Mission data refreshed.");

    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  // ======================================
  // LOADING SCREEN
  // ======================================

  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-4 text-[#F5F1E7]">

        <div className="relative flex h-20 w-20 items-center justify-center">

          <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#C3B091]/10 border-t-[#C3B091]" />

          <Shield
            size={32}
            className="text-[#C3B091]"
          />

        </div>

        <h2 className="text-xl font-bold tracking-widest">
          MISSION 150
        </h2>

        <p className="text-sm text-[#9CA394]">
          Loading mission intelligence...
        </p>

      </div>
    );
  }

  // ======================================
  // INITIAL ERROR
  // ======================================

  if (!plans.length) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-4 p-6 text-center">

        <AlertCircle
          size={40}
          className="text-red-400"
        />

        <h2 className="text-xl font-semibold text-[#F5F1E7]">
          Mission Unavailable
        </h2>

        <p className="max-w-md text-sm text-[#9CA394]">
          {error ||
            "No study plans found. Check the backend and mission seeder."}
        </p>

        <button
          onClick={() => void loadMission()}
          className="flex items-center gap-2 rounded-xl bg-[#C3B091] px-5 py-3 text-sm font-semibold text-[#161B15]"
        >

          <RefreshCw size={16} />

          Retry Connection

        </button>

      </div>
    );
  }

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 pb-24 text-[#F5F1E7] lg:pb-8">

      {/* =================================
          MISSION HERO
      ================================= */}

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-[#C3B091]/15 bg-gradient-to-br from-[#35402D] via-[#242D20] to-[#161B15] p-5 sm:p-8"
      >

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border border-[#C3B091]/10"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-5 -top-9 h-52 w-52 rounded-full border border-[#C3B091]/10"
        />

        <Shield
          aria-hidden="true"
          size={180}
          strokeWidth={0.6}
          className="pointer-events-none absolute -bottom-10 right-4 text-[#C3B091]/[0.06]"
        />

        <div className="relative z-10">

          <div className="flex items-center justify-between gap-3">

            <div className="flex items-center gap-2">

              <Target
                size={16}
                className="text-[#C3B091]"
              />

              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C3B091] sm:text-xs">
                Operation 2027
              </span>

            </div>

            <button
              onClick={() =>
                void handleRefresh()
              }
              disabled={busy}
              aria-label="Refresh mission"
              className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-[#C3B091] transition-colors hover:bg-white/10 disabled:opacity-50"
            >

              <RefreshCw
                size={17}
                className={
                  refreshing
                    ? "animate-spin"
                    : ""
                }
              />

            </button>

          </div>

          <h1 className="mt-5 font-heading text-5xl font-bold uppercase leading-none tracking-wide text-[#F5F1E7] sm:text-7xl">
            Mission
            <span className="ml-2 text-[#C3B091]">
              150
            </span>
          </h1>

          {branding.taglineMl && (
            <p className="mt-3 font-malayalam text-sm leading-relaxed text-[#C3B091] sm:text-lg">
              {branding.taglineMl}
            </p>
          )}

          <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#9CA394] sm:text-sm">
            Every day is a step closer to the uniform.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs">

            {calendar && (
              <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-black/10 px-3 py-2">

                <CalendarDays
                  size={14}
                  className="text-[#C3B091]"
                />

                {formatDate(calendar.startDate)}
                {" — "}
                {formatDate(calendar.endDate)}

              </div>
            )}

            <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-black/10 px-3 py-2">

              <Clock3
                size={14}
                className="text-[#C3B091]"
              />

              4 Hours / Day

            </div>

          </div>

          {calendar?.status === "upcoming" && (
            <div className="mt-5 inline-flex rounded-lg border border-[#C3B091]/20 bg-[#C3B091]/10 px-3 py-2 text-xs text-[#C3B091]">

              Mission begins in{" "}
              {calendar.daysUntilStart} day(s)

            </div>
          )}

          {calendar?.status === "ended" && (
            <div className="mt-5 text-sm text-[#C3B091]">
              Mission schedule has ended.
            </div>
          )}

        </div>

      </motion.section>

      {/* =================================
          OVERVIEW STATISTICS
      ================================= */}

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">

        <StatCard
          icon={CalendarCheck}
          label="Days Completed"
          value={
            overview
              ? `${overview.completedDays}/${overview.totalDays}`
              : "—"
          }
          detail="Daily missions"
        />

        <StatCard
          icon={Clock3}
          label="Study Hours"
          value={
            overview
              ? `${overview.completedHours}h`
              : "—"
          }
          detail={
            overview
              ? `Target: ${overview.totalHours} hours`
              : "Progress unavailable"
          }
        />

        <StatCard
          icon={Target}
          label="Mission Progress"
          value={
            overview
              ? `${overview.overallPercentage}%`
              : "—"
          }
          detail="Study plan completion"
        />

        <StatCard
          icon={Flame}
          label="Study Streak"
          value={
            overview
              ? `${overview.currentStreak} Days`
              : "—"
          }
          detail={
            overview
              ? `Best: ${overview.longestStreak} days`
              : "Progress unavailable"
          }
        />

      </section>

      {/* =================================
          FEEDBACK
      ================================= */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
        >

          <AlertCircle
            size={19}
            className="shrink-0"
          />

          {error}

        </div>
      )}

      {notice && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 rounded-xl border border-[#82966B]/25 bg-[#82966B]/10 p-4 text-sm text-[#B4C4A1]"
        >

          <CheckCircle2
            size={19}
            className="shrink-0"
          />

          {notice}

        </motion.div>
      )}

      {/* =================================
          MAIN CONTENT GRID
      ================================= */}

      <div className="grid items-start gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">

        {/* ===============================
            LEFT: MISSION NAVIGATOR
        =============================== */}

        <aside className="space-y-5">

          <section className="rounded-2xl border border-white/[0.07] bg-[#20271E] p-4 sm:p-5">

            <div className="mb-5 flex items-center gap-3">

              <CalendarDays
                size={20}
                className="text-[#C3B091]"
              />

              <div>

                <h2 className="font-semibold">
                  Mission Navigator
                </h2>

                <p className="text-xs text-[#9CA394]">
                  Select your study phase
                </p>

              </div>

            </div>

            {/* PHASE BUTTONS */}

            <div className="space-y-2">

              {PHASES.map((phase) => {
                const active =
                  selectedPhase === phase.id;

                const stats =
                  progress?.phases.find(
                    (item) =>
                      item.phase === phase.id
                  );

                return (
                  <button
                    key={phase.id}
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      selectPhase(phase.id)
                    }
                    aria-pressed={active}
                    className={`w-full rounded-xl border p-3 text-left transition-colors disabled:opacity-60 ${
                      active
                        ? "border-[#C3B091]/40 bg-[#C3B091]/10"
                        : "border-white/[0.05] bg-[#161B15]/40 hover:border-[#C3B091]/20"
                    }`}
                  >

                    <div className="flex items-center gap-3">

                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                          active
                            ? "bg-[#C3B091] text-[#161B15]"
                            : "bg-[#35402D] text-[#C3B091]"
                        }`}
                      >

                        {String(phase.id).padStart(
                          2,
                          "0"
                        )}

                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="text-xs font-semibold sm:text-sm">
                          {phase.name}
                        </p>

                        <p className="mt-1 text-[10px] text-[#9CA394]">
                          Day {phase.start} – {phase.end}
                        </p>

                      </div>

                      <span className="text-xs font-medium text-[#C3B091]">
                        {stats
                          ? `${stats.percentage}%`
                          : "—"}
                      </span>

                    </div>

                    <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]">

                      <div
                        className="h-full rounded-full bg-[#C3B091] transition-all duration-500"
                        style={{
                          width: `${stats?.percentage ?? 0}%`,
                        }}
                      />

                    </div>

                  </button>
                );
              })}

            </div>

          </section>

          {/* ===============================
              DAY CALENDAR
          =============================== */}

          <section className="rounded-2xl border border-white/[0.07] bg-[#20271E] p-4 sm:p-5">

            <div className="mb-4 flex items-center justify-between gap-2">

              <div>

                <p className="text-[10px] uppercase tracking-widest text-[#C3B091]">
                  Phase {selectedPhase}
                </p>

                <h3 className="mt-1 text-sm font-semibold">
                  {currentPhase.name}
                </h3>

              </div>

              <button
                disabled={busy || !calendar}
                onClick={() =>
                  selectDay(
                    calendar?.currentDay ?? 1
                  )
                }
                className="rounded-lg border border-[#C3B091]/20 px-3 py-2 text-xs text-[#C3B091] hover:bg-[#C3B091]/10 disabled:opacity-50"
              >

                {calendar?.hasStarted &&
                !calendar.hasEnded
                  ? "Today"
                  : "Current Day"}

              </button>

            </div>

            <div className="grid grid-cols-6 gap-2">

              {phasePlans.map((plan) => {
                const active =
                  plan.day === selectedDay;

                const completed =
                  plan.progress.isCompleted;

                const started =
                  plan.progress.completedTasks > 0;

                const isToday =
                  calendar?.status === "active" &&
                  plan.day === calendar.currentDay;

                return (
                  <button
                    key={plan._id}
                    disabled={busy}
                    onClick={() =>
                      selectDay(plan.day)
                    }
                    aria-label={`Day ${plan.day}, ${plan.progress.status}`}
                    aria-pressed={active}
                    title={formatDate(plan.date)}
                    className={`relative flex aspect-square items-center justify-center rounded-lg border text-xs font-semibold transition-all disabled:opacity-60 ${
                      active
                        ? "border-[#C3B091] bg-[#C3B091] text-[#161B15]"
                        : completed
                          ? "border-[#82966B]/40 bg-[#82966B]/15 text-[#B4C4A1]"
                          : started
                            ? "border-[#C3B091]/30 bg-[#C3B091]/10 text-[#C3B091]"
                            : "border-white/[0.06] bg-[#161B15] text-[#9CA394] hover:border-[#C3B091]/30"
                    }`}
                  >

                    {completed && !active ? (
                      <Check size={16} />
                    ) : (
                      String(plan.day).padStart(
                        2,
                        "0"
                      )
                    )}

                    {isToday && (
                      <span className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${
                        active
                          ? "bg-[#161B15]"
                          : "bg-[#C3B091]"
                      }`} />
                    )}

                  </button>
                );
              })}

            </div>

            <div className="mt-5 flex flex-wrap gap-x-3 gap-y-2 text-[10px] text-[#9CA394]">

              <span className="flex items-center gap-1.5">

                <span className="h-2 w-2 rounded-sm bg-[#82966B]" />

                Completed

              </span>

              <span className="flex items-center gap-1.5">

                <span className="h-2 w-2 rounded-sm bg-[#C3B091]/40" />

                In Progress

              </span>

              <span className="flex items-center gap-1.5">

                <span className="h-2 w-2 rounded-sm border border-white/20 bg-[#161B15]" />

                Pending

              </span>

            </div>

            <div className="mt-5 border-t border-white/[0.06] pt-4">

              <div className="flex justify-between text-xs">

                <span className="text-[#9CA394]">
                  Phase completion
                </span>

                <span className="text-[#C3B091]">
                  {phaseProgress
                    ? `${phaseProgress.completedDays}/${phaseProgress.totalDays} days`
                    : "—"}
                </span>

              </div>

            </div>

          </section>

        </aside>

        {/* ===============================
            RIGHT: DAILY STUDY PLAN
        =============================== */}

        <main className="min-w-0 space-y-5">

          {selectedPlan && dailyProgress ? (
            <>

              {/* DAILY HEADER */}

              <motion.section
                key={selectedPlan.day}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-white/[0.07] bg-[#20271E] p-4 sm:p-6"
              >

                <div className="flex items-start justify-between gap-3">

                  <div>

                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C3B091]">
                      Daily Objectives
                    </p>

                    <h2 className="mt-2 font-heading text-4xl font-bold uppercase sm:text-5xl">

                      Day{" "}

                      <span className="text-[#C3B091]">

                        {String(
                          selectedPlan.day
                        ).padStart(3, "0")}

                      </span>

                    </h2>

                    <p className="mt-2 text-xs text-[#9CA394] sm:text-sm">
                      {formatDate(selectedPlan.date)}
                    </p>

                  </div>

                  <div className="flex shrink-0 items-center gap-2">

                    <button
                      disabled={
                        selectedDay === 1 ||
                        busy
                      }
                      onClick={() =>
                        selectDay(selectedDay - 1)
                      }
                      aria-label="Previous day"
                      className="rounded-lg border border-white/10 p-2 text-[#C3B091] hover:bg-white/5 disabled:opacity-30"
                    >

                      <ChevronLeft size={20} />

                    </button>

                    <button
                      disabled={
                        selectedDay === 150 ||
                        busy
                      }
                      onClick={() =>
                        selectDay(selectedDay + 1)
                      }
                      aria-label="Next day"
                      className="rounded-lg border border-white/10 p-2 text-[#C3B091] hover:bg-white/5 disabled:opacity-30"
                    >

                      <ChevronRight size={20} />

                    </button>

                  </div>

                </div>

                <div className="mt-5">

                  <h3 className="text-sm font-semibold text-[#F5F1E7]">
                    {selectedPlan.title}
                  </h3>

                  <p className="mt-1 font-malayalam text-sm leading-relaxed text-[#9CA394]">
                    {selectedPlan.description}
                  </p>

                </div>

                {/* DAILY PROGRESS */}

                <div className="mt-6 rounded-xl border border-white/[0.05] bg-[#161B15]/70 p-4">

                  <div className="mb-3 flex items-center justify-between">

                    <span className="text-xs text-[#9CA394]">
                      Daily Progress
                    </span>

                    <span className="text-xl font-bold text-[#C3B091]">
                      {dailyProgress.percentage}%
                    </span>

                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-[#35402D]">

                    <motion.div
                      initial={false}
                      animate={{
                        width: `${dailyProgress.percentage}%`,
                      }}
                      transition={{
                        duration: 0.4,
                      }}
                      className="h-full rounded-full bg-[#C3B091]"
                    />

                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">

                    <div>

                      <p className="text-sm font-semibold sm:text-lg">

                        {dailyProgress.completedTasks}
                        /
                        {dailyProgress.totalTasks}

                      </p>

                      <p className="mt-1 text-[10px] text-[#9CA394]">
                        Tasks
                      </p>

                    </div>

                    <div>

                      <p className="text-sm font-semibold sm:text-lg">

                        {formatDuration(
                          dailyProgress.completedMinutes
                        )}

                      </p>

                      <p className="mt-1 text-[10px] text-[#9CA394]">
                        Completed
                      </p>

                    </div>

                    <div>

                      <p className="text-sm font-semibold sm:text-lg">

                        {formatDuration(
                          dailyProgress.remainingMinutes
                        )}

                      </p>

                      <p className="mt-1 text-[10px] text-[#9CA394]">
                        Remaining
                      </p>

                    </div>

                  </div>

                </div>

              </motion.section>

              {/* DAILY TASKS */}

              <section className="rounded-2xl border border-white/[0.07] bg-[#20271E] p-4 sm:p-6">

                <div className="mb-5 flex items-center justify-between gap-3">

                  <div className="flex items-center gap-3">

                    <ClipboardList
                      size={21}
                      className="text-[#C3B091]"
                    />

                    <div>

                      <h3 className="font-semibold">
                        Study Objectives
                      </h3>

                      <p className="mt-1 font-malayalam text-xs text-[#9CA394]">
                        ഇന്നത്തെ പഠനലക്ഷ്യങ്ങൾ
                      </p>

                    </div>

                  </div>

                  <span className="text-xs text-[#C3B091]">
                    {formatDuration(
                      selectedPlan.targetMinutes
                    )}
                  </span>

                </div>

                <div className="space-y-3">

                  {selectedPlan.tasks.map(
                    (task, index) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        index={index}
                        disabled={busy}
                        updating={
                          updatingTask === task._id
                        }
                        onToggle={() =>
                          void handleToggleTask(task)
                        }
                      />
                    )
                  )}

                </div>

                {dailyProgress.isCompleted && (
                  <motion.div
                    initial={{
                      opacity: 0,
                      scale: 0.97,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}
                    className="mt-5 flex items-center gap-4 rounded-xl border border-[#82966B]/30 bg-[#82966B]/10 p-4"
                  >

                    <Trophy
                      size={30}
                      className="shrink-0 text-[#C3B091]"
                    />

                    <div>

                      <h4 className="font-semibold text-[#B4C4A1]">
                        Daily Mission Accomplished
                      </h4>

                      <p className="mt-1 font-malayalam text-xs leading-relaxed text-[#9CA394]">
                        ഇന്നത്തെ പഠനലക്ഷ്യങ്ങൾ
                        പൂർത്തിയാക്കി.
                        ലക്ഷ്യത്തിലേക്ക് ഒരു പടി കൂടി.
                      </p>

                    </div>

                  </motion.div>
                )}

              </section>

              {/* STUDY NOTES */}

              <section className="rounded-2xl border border-white/[0.07] bg-[#20271E] p-4 sm:p-6">

                <div className="mb-5 flex items-center gap-3">

                  <NotebookPen
                    size={21}
                    className="text-[#C3B091]"
                  />

                  <div>

                    <h3 className="font-semibold">
                      Field Notes
                    </h3>

                    <p className="mt-1 font-malayalam text-xs text-[#9CA394]">
                      പഠന കുറിപ്പുകൾ
                    </p>

                  </div>

                </div>

                <textarea
                  value={notes}
                  onChange={(event) =>
                    setNotes(event.target.value)
                  }
                  disabled={
                    savingNotes || refreshing
                  }
                  maxLength={10000}
                  rows={6}
                  placeholder="ഇന്ന് പഠിച്ച കാര്യങ്ങൾ, സംശയങ്ങൾ, ആവർത്തിക്കേണ്ട വിഷയങ്ങൾ എന്നിവ ഇവിടെ കുറിക്കാം..."
                  className="w-full resize-y rounded-xl border border-white/[0.08] bg-[#161B15] p-4 font-malayalam text-sm leading-relaxed text-[#F5F1E7] outline-none transition-colors placeholder:text-[#9CA394]/50 focus:border-[#C3B091]/50 disabled:opacity-60"
                />

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

                  <div className="text-xs text-[#9CA394]">

                    {notes.length}/10000

                    {notesChanged && (
                      <span className="ml-2 text-[#C3B091]">
                        Unsaved changes
                      </span>
                    )}

                  </div>

                  <button
                    disabled={
                      busy || !notesChanged
                    }
                    onClick={() =>
                      void handleSaveNotes()
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#C3B091] px-5 py-3 text-xs font-bold text-[#161B15] transition-colors hover:bg-[#D6C7AC] disabled:cursor-not-allowed disabled:opacity-40"
                  >

                    {savingNotes ? (
                      <LoaderCircle
                        size={16}
                        className="animate-spin"
                      />
                    ) : (
                      <Save size={16} />
                    )}

                    {savingNotes
                      ? "Saving..."
                      : "Save Notes"}

                  </button>

                </div>

              </section>

            </>
          ) : (
            <div className="rounded-2xl border border-white/[0.07] bg-[#20271E] p-8 text-center text-sm text-[#9CA394]">

              No study plan found for this day.

            </div>
          )}

        </main>

      </div>

      {/* =================================
          FOOTER
      ================================= */}

      <footer className="border-t border-white/[0.06] py-5 text-center">

        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C3B091]">
          Discipline • Dedication • Success
        </p>

        <p className="mt-2 text-[10px] text-[#9CA394]">
          {branding.applicationName}
          {branding.tagline && ` — ${branding.tagline}`}
        </p>

      </footer>

    </div>
  );
}