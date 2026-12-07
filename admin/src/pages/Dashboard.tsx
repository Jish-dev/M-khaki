import {
  BookOpen,
  Layers3,
  FileCheck2,
  Clock3,
  ShieldCheck,
  FilePenLine,
  Bot,
  RefreshCw,
  ArrowUpRight,
  ArrowRight,
  AlertCircle,
  CircleCheck,
  CircleX,
  Plus,
  Target,
  Star,
  Shield,
} from "lucide-react";

import type {
  LucideIcon,
} from "lucide-react";

import { Link } from "react-router-dom";

import { motion } from "motion/react";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import {
  useAdminDashboard,
} from "../hooks/useAdminDashboard";

import {
  useAuth,
} from "../hooks/useAuth";

import type {
  AdminTopicSummary,
} from "../types/admin";

// ========================================
// STAT CARD
// ========================================

interface StatCardProps {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  color: string;
  path: string;
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
  path,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="admin-panel p-5"
    >

      <div className="flex items-center justify-between">

        <div
          style={{
            color,
            backgroundColor: `${color}15`,
          }}
          className="w-11 h-11 rounded-xl flex items-center justify-center"
        >
          <Icon size={22} />
        </div>

        <Link
          to={path}
          aria-label={`Open ${title}`}
          className="text-muted hover:text-khaki"
        >
          <ArrowUpRight size={19} />
        </Link>

      </div>

      <p className="text-sm text-muted mt-5">
        {title}
      </p>

      <h3 className="font-heading text-5xl font-bold mt-1">
        {value.toLocaleString("en-IN")}
      </h3>

      <p className="text-xs text-muted mt-3">
        {description}
      </p>

    </motion.div>
  );
}

// ========================================
// STATUS BADGE
// ========================================

function TopicStatus({
  topic,
}: {
  topic: AdminTopicSummary;
}) {
  if (
    topic.status === "published" &&
    topic.verificationStatus === "verified"
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400">

        <CircleCheck size={12} />

        Published

      </span>
    );
  }

  if (
    topic.verificationStatus === "rejected"
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-red-500/10 text-red-400">

        <CircleX size={12} />

        Rejected

      </span>
    );
  }

  if (
    topic.verificationStatus === "verified"
  ) {
    return (
      <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-300">
        Verified
      </span>
    );
  }

  return (
    <span className="text-xs px-2.5 py-1 rounded-full bg-khaki/10 text-khaki">
      Pending
    </span>
  );
}

// ========================================
// QUICK ACTION
// ========================================

function QuickAction({
  title,
  description,
  icon: Icon,
  path,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  path: string;
}) {
  return (
    <Link
      to={path}
      className="flex items-center gap-3 p-3 rounded-xl border border-military hover:bg-military/50 transition-colors"
    >

      <div className="w-10 h-10 rounded-lg bg-military flex items-center justify-center text-khaki shrink-0">

        <Icon size={19} />

      </div>

      <div className="flex-1 min-w-0">

        <p className="text-sm font-medium">
          {title}
        </p>

        <p className="text-xs text-muted mt-1">
          {description}
        </p>

      </div>

      <ArrowRight
        size={16}
        className="text-muted shrink-0"
      />

    </Link>
  );
}

// ========================================
// DATE FORMAT
// ========================================

const formatDate = (date: string) => {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }
  ).format(value);
};

// ========================================
// LOADING SKELETON
// ========================================

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">

      <div className="h-48 rounded-2xl bg-panel" />

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">

        {Array.from({
          length: 4,
        }).map((_, index) => (
          <div
            key={index}
            className="h-48 bg-panel rounded-2xl"
          />
        ))}

      </div>

      <div className="grid xl:grid-cols-2 gap-5">

        <div className="h-72 rounded-2xl bg-panel" />

        <div className="h-72 rounded-2xl bg-panel" />

      </div>

    </div>
  );
}

// ========================================
// DASHBOARD PAGE
// ========================================

export default function Dashboard() {
  const { user } = useAuth();

  const {
    overview,
    recentTopics,
    loading,
    refreshing,
    error,
    lastUpdated,
    refresh,
  } = useAdminDashboard();

  if (loading && !overview) {
    return <DashboardSkeleton />;
  }

  if (!overview) {
    return (
      <div className="admin-panel p-10 text-center">

        <AlertCircle
          size={40}
          className="text-red-400 mx-auto"
        />

        <h2 className="font-heading text-3xl font-bold mt-4">
          Dashboard unavailable
        </h2>

        <p className="text-muted text-sm mt-3">
          {error || "No dashboard data available."}
        </p>

        <button
          onClick={() => void refresh()}
          disabled={refreshing}
          className="admin-primary-button mt-6"
        >
          <RefreshCw
            size={16}
            className={
              refreshing
                ? "animate-spin"
                : ""
            }
          />

          Try Again

        </button>

      </div>
    );
  }

  const publishingPercentage =
    Math.min(
      100,
      Math.max(
        0,
        overview.publishingPercentage
      )
    );

  const verificationData = [
    {
      name: "Verified",
      value: overview.verifiedTopics,
      color: "#82966B",
    },

    {
      name: "Pending",
      value: overview.pendingVerification,
      color: "#C3B091",
    },

    {
      name: "Rejected",
      value: overview.rejectedTopics,
      color: "#B96C6C",
    },
  ];

  const hasChartData =
    verificationData.some(
      (item) => item.value > 0
    );

  const stats: StatCardProps[] = [
    {
      title: "Total Subjects",
      value: overview.totalSubjects,
      description:
        `${overview.activeSubjects} active subjects`,
      icon: BookOpen,
      color: "#C3B091",
      path: "/subjects",
    },

    {
      title: "Total Topics",
      value: overview.totalTopics,
      description:
        `${overview.draftTopics} draft topics`,
      icon: Layers3,
      color: "#81A5C9",
      path: "/topics",
    },

    {
      title: "Published Lessons",
      value: overview.publishedTopics,
      description: "Verified and published",
      icon: FileCheck2,
      color: "#82966B",
      path: "/lessons",
    },

    {
      title: "Pending Review",
      value: overview.pendingVerification,
      description: "Awaiting verification",
      icon: Clock3,
      color: "#D4AD70",
      path: "/verification",
    },
  ];

  return (
    <div className="max-w-400 mx-auto space-y-6">

      {/* PAGE TITLE */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <p className="text-xs uppercase tracking-[0.2em] text-khaki">
            Command Centre
          </p>

          <h1 className="font-heading text-4xl font-bold mt-1">
            Mission Overview
          </h1>

          <p className="text-sm text-muted mt-2">
            Manage your learning ecosystem.
          </p>

        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-panel border border-military text-sm text-khaki hover:bg-military"
        >

          <RefreshCw
            size={16}
            className={
              refreshing
                ? "animate-spin"
                : ""
            }
          />

          Refresh

        </button>

      </div>

      {/* REFRESH ERROR */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl p-4 bg-red-500/10 border border-red-500/20 text-red-300 text-sm"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
          />

          {error} Showing last loaded data.

        </div>
      )}

      {/* HERO */}

      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative overflow-hidden rounded-2xl bg-linear-to-r from-military to-panel border border-khaki/15 p-6 md:p-9"
      >

        <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-10 pointer-events-none">

          <div className="relative flex items-center justify-center">

            <Shield
              size={220}
              strokeWidth={0.7}
              className="text-khaki"
            />

            <Star
              size={80}
              fill="currentColor"
              className="absolute text-khaki"
            />

          </div>

        </div>

        <div className="relative z-10">

          <div className="inline-flex items-center gap-2 text-xs text-khaki tracking-widest">

            <Target size={16} />

            CONTENT COMMAND

          </div>

          <h2 className="font-heading text-5xl md:text-6xl font-bold mt-3">
            MISSION CONTROL
          </h2>

          <p className="text-sm text-cream/80 mt-3">
            Welcome back, {user?.name || "Admin"}.
          </p>

          <p className="text-sm text-muted mt-1">
            Build knowledge. Prepare warriors.
          </p>

          <Link
            to="/lessons"
            className="admin-primary-button mt-6"
          >

            <FilePenLine size={17} />

            Lesson Studio

          </Link>

        </div>

      </motion.section>

      {/* STATISTICS */}

      <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">

        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}

      </section>

      {/* PROGRESS AND QUICK ACTIONS */}

      <section className="grid xl:grid-cols-3 gap-5">

        {/* PUBLISHING PROGRESS */}

        <div className="admin-panel p-6 xl:col-span-2">

          <div className="flex items-center justify-between gap-3">

            <div>

              <h3 className="font-heading text-2xl font-bold">
                Publishing Progress
              </h3>

              <p className="text-xs text-muted mt-1">
                Published content across the syllabus
              </p>

            </div>

            <ShieldCheck
              size={25}
              className="text-khaki"
            />

          </div>

          <div className="flex items-end justify-between mt-8">

            <div>

              <span className="font-heading text-6xl font-bold text-khaki">
                {publishingPercentage}%
              </span>

              <p className="text-xs text-muted mt-2">
                Content published
              </p>

            </div>

            <p className="text-sm text-muted">

              <span className="text-cream font-semibold">
                {overview.publishedTopics}
              </span>

              {" / "}

              {overview.totalTopics}

            </p>

          </div>

          <div
            role="progressbar"
            aria-label="Publishing progress"
            aria-valuenow={publishingPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-3 bg-olive rounded-full mt-5 overflow-hidden"
          >

            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${publishingPercentage}%`,
              }}
              transition={{
                duration: 0.8,
              }}
              className="h-full rounded-full bg-khaki"
            />

          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8">

            <div className="bg-olive/60 rounded-xl p-4">

              <p className="text-xs text-muted">
                Draft Lessons
              </p>

              <p className="font-heading text-3xl font-bold mt-2">
                {overview.draftTopics}
              </p>

            </div>

            <div className="bg-olive/60 rounded-xl p-4">

              <p className="text-xs text-muted">
                Verified Topics
              </p>

              <p className="font-heading text-3xl font-bold text-emerald-400 mt-2">
                {overview.verifiedTopics}
              </p>

            </div>

            <div className="bg-olive/60 rounded-xl p-4">

              <p className="text-xs text-muted">
                Rejected Topics
              </p>

              <p className="font-heading text-3xl font-bold text-red-400 mt-2">
                {overview.rejectedTopics}
              </p>

            </div>

          </div>

        </div>

        {/* QUICK ACTIONS */}

        <div className="admin-panel p-5">

          <h3 className="font-heading text-2xl font-bold">
            Quick Actions
          </h3>

          <p className="text-xs text-muted mt-1 mb-5">
            Content management shortcuts
          </p>

          <div className="space-y-3">

            <QuickAction
              title="Manage Subjects"
              description="Organize syllabus"
              icon={BookOpen}
              path="/subjects"
            />

            <QuickAction
              title="Create Topic"
              description="Expand knowledge base"
              icon={Plus}
              path="/topics"
            />

            <QuickAction
              title="Write Lesson"
              description="Malayalam content studio"
              icon={FilePenLine}
              path="/lessons"
            />

            <QuickAction
              title="Review Content"
              description="Verify and publish"
              icon={ShieldCheck}
              path="/verification"
            />

          </div>

        </div>

      </section>

      {/* VERIFICATION CHART */}

      <section className="grid xl:grid-cols-2 gap-5">

        <div className="admin-panel p-6">

          <h3 className="font-heading text-2xl font-bold">
            Content Verification
          </h3>

          <p className="text-xs text-muted mt-1">
            Quality control overview
          </p>

          <div className="grid sm:grid-cols-2 items-center gap-4 mt-4">

            <div className="relative h-52 min-w-0">

              {hasChartData ? (
                <>

                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >

                    <PieChart>

                      <Pie
                        data={verificationData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={62}
                        outerRadius={88}
                        paddingAngle={3}
                        stroke="none"
                      >

                        {verificationData.map(
                          (item) => (
                            <Cell
                              key={item.name}
                              fill={item.color}
                            />
                          )
                        )}

                      </Pie>

                      <Tooltip
                        contentStyle={{
                          backgroundColor:
                            "#20271E",

                          border:
                            "1px solid #35402D",

                          borderRadius: "10px",

                          color: "#F5F1E7",
                        }}
                        itemStyle={{
                          color: "#F5F1E7",
                        }}
                      />

                    </PieChart>

                  </ResponsiveContainer>

                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">

                    <p className="font-heading text-4xl font-bold">
                      {overview.totalTopics}
                    </p>

                    <p className="text-xs text-muted">
                      Total Topics
                    </p>

                  </div>

                </>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-muted">
                  No verification data
                </div>
              )}

            </div>

            <div className="space-y-4">

              {verificationData.map(
                (item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-3"
                  >

                    <div className="flex items-center gap-2">

                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            item.color,
                        }}
                      />

                      <span className="text-sm text-muted">
                        {item.name}
                      </span>

                    </div>

                    <span className="font-semibold">
                      {item.value}
                    </span>

                  </div>
                )
              )}

            </div>

          </div>

        </div>

        {/* AI CONTENT */}

        <div className="admin-panel p-6 flex flex-col justify-between">

          <div>

            <div className="w-12 h-12 bg-military rounded-xl flex items-center justify-center text-khaki">

              <Bot size={26} />

            </div>

            <h3 className="font-heading text-3xl font-bold mt-5">
              MITHRA AI
            </h3>

            <p className="text-sm text-muted mt-2">
              AI-assisted lesson generation and
              structured PSC learning content.
            </p>

            <div className="mt-5 bg-olive/60 rounded-xl p-4">

              <p className="text-xs text-muted">
                AI-generated topics
              </p>

              <p className="font-heading text-4xl font-bold text-khaki mt-2">
                {overview.aiGeneratedTopics}
              </p>

            </div>

          </div>

          <Link
            to="/mithra"
            className="mt-5 flex items-center justify-between gap-2 text-sm text-khaki border-t border-military pt-4"
          >

            Mithra AI Studio

            <ArrowRight size={17} />

          </Link>

        </div>

      </section>

      {/* RECENT TOPICS */}

      <section className="admin-panel overflow-hidden">

        <div className="p-5 md:p-6 flex items-center justify-between gap-3">

          <div>

            <h3 className="font-heading text-2xl font-bold">
              Recently Updated Topics
            </h3>

            <p className="text-xs text-muted mt-1">
              Latest content activity
            </p>

          </div>

          <Link
            to="/topics"
            className="flex items-center gap-2 text-xs text-khaki shrink-0"
          >

            View All

            <ArrowRight size={14} />

          </Link>

        </div>

        {recentTopics.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted border-t border-military">
            No topics available.
          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-sm text-left min-w-160">

              <thead className="bg-olive/50 border-y border-military">

                <tr className="text-xs text-muted">

                  <th className="px-6 py-4 font-medium">
                    Topic
                  </th>

                  <th className="px-4 py-4 font-medium">
                    Subject
                  </th>

                  <th className="px-4 py-4 font-medium">
                    Status
                  </th>

                  <th className="px-4 py-4 font-medium">
                    Updated
                  </th>

                </tr>

              </thead>

              <tbody>

                {recentTopics.map(
                  (topic) => (
                    <tr
                      key={topic._id}
                      className="border-b last:border-b-0 border-military/70 hover:bg-military/20"
                    >

                      <td className="px-6 py-4">

                        <p className="font-malayalam font-medium">
                          {topic.titleMl ||
                            topic.title}
                        </p>

                        <p className="text-xs text-muted mt-1">
                          {topic.difficulty}
                        </p>

                      </td>

                      <td className="px-4 py-4 text-muted">

                        {topic.subject?.name ||
                          "Unknown"}

                      </td>

                      <td className="px-4 py-4">

                        <TopicStatus
                          topic={topic}
                        />

                      </td>

                      <td className="px-4 py-4 text-xs text-muted whitespace-nowrap">

                        {formatDate(
                          topic.updatedAt
                        )}

                      </td>

                    </tr>
                  )
                )}

              </tbody>

            </table>

          </div>
        )}

      </section>

      {/* LAST UPDATED */}

      <div className="flex items-center justify-end gap-2 text-xs text-muted">

        <RefreshCw size={12} />

        {lastUpdated
          ? `Last updated: ${lastUpdated.toLocaleTimeString(
              "en-IN",
              {
                timeZone: "Asia/Kolkata",
              }
            )}`
          : "Not yet updated"}

      </div>

    </div>
  );
}