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
} from "lucide-react";

import { Link } from "react-router-dom";
import { motion } from "motion/react";

const stats = [
  {
    label: "Mission Day",
    value: "0 / 150",
    icon: CalendarDays,
  },
  {
    label: "Study Today",
    value: "0 / 4 hrs",
    icon: Clock3,
  },
  {
    label: "Syllabus Completed",
    value: "0%",
    icon: BookOpen,
  },
  {
    label: "Study Streak",
    value: "0 Days",
    icon: Flame,
  },
];

const dailyPlan = [
  {
    subject: "കേരള ചരിത്രം",
    topic: "കേരള ചരിത്രത്തിന് ഒരാമുഖം",
    duration: "60 min",
  },
  {
    subject: "അടിസ്ഥാന ശാസ്ത്രം",
    topic: "ശാസ്ത്രത്തിന്റെ അടിസ്ഥാന ആശയങ്ങൾ",
    duration: "60 min",
  },
  {
    subject: "ഇംഗ്ലീഷ്",
    topic: "Parts of Speech",
    duration: "45 min",
  },
  {
    subject: "ഗണിതം",
    topic: "സംഖ്യകളും അടിസ്ഥാന ക്രിയകളും",
    duration: "45 min",
  },
  {
    subject: "ആവർത്തനം & MCQ",
    topic: "പഠിച്ച വിഷയങ്ങളുടെ ആവർത്തനം",
    duration: "30 min",
  },
];

const subjects = [
  "ചരിത്രം",
  "ഭൂമിശാസ്ത്രം",
  "ഭരണഘടന",
  "ശാസ്ത്രം",
  "പൊതുവിജ്ഞാനം",
  "ഗണിതം",
  "ഇംഗ്ലീഷ്",
  "മലയാളം",
];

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

export default function Dashboard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >

      {/* Hero Section */}

      <section className="relative overflow-hidden rounded-2xl border border-khaki/10 bg-military p-6 md:p-9">

        <Shield
          size={260}
          strokeWidth={0.6}
          className="pointer-events-none absolute -right-10 -top-8 text-khaki/10"
        />

        <div className="relative z-10">

          <p className="text-[10px] font-semibold tracking-[0.2em] text-khaki">
            OPERATION KHAKI • TARGET 2027
          </p>

          <h1 className="mt-3 font-heading text-4xl font-bold md:text-6xl">
            Your mission starts here.
          </h1>

          <p className="mt-3 font-malayalam text-sm leading-relaxed text-cream/80">
            കാക്കിക്കുപ്പായത്തിലേക്കൊരു യാത്ര
          </p>

          <p className="mt-2 text-sm text-cream/60">
            150 Days. 600 Hours. One Dream.
          </p>

          <Link
            to="/mission"
            className="mt-6 inline-flex items-center gap-3 rounded-lg bg-khaki px-5 py-3 text-sm font-semibold text-olive transition hover:brightness-110"
          >
            View Mission
            <ArrowRight size={17} />
          </Link>

          <p className="mt-4 text-[10px] tracking-wider text-khaki">
            MISSION BEGINS DECEMBER 01, 2026
          </p>

        </div>
      </section>

      {/* Statistics */}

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

              <h3 className="text-xl font-bold md:text-2xl">
                {item.value}
              </h3>

              <p className="mt-2 text-xs text-muted">
                {item.label}
              </p>
            </article>
          );
        })}

      </section>

      {/* Study Plan & Progress */}

      <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">

        <article className="rounded-2xl border border-white/5 bg-panel p-5">

          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold">
                Day 01 Study Plan
              </h2>

              <p className="mt-1 text-xs text-muted">
                December 1 • 4 Hours
              </p>
            </div>

            <Link
              to="/mission"
              className="text-xs font-medium text-khaki"
            >
              View Plan
            </Link>
          </div>

          <div className="space-y-3">

            {dailyPlan.map((item) => (
              <div
                key={item.subject}
                className="flex items-center gap-3 rounded-xl border border-white/5 bg-olive/50 p-3"
              >
                <Circle
                  size={19}
                  className="shrink-0 text-khaki/60"
                />

                <div className="min-w-0 flex-1">
                  <h3 className="font-malayalam text-sm font-medium">
                    {item.subject}
                  </h3>

                  <p className="mt-1 font-malayalam text-[11px] leading-relaxed text-muted">
                    {item.topic}
                  </p>
                </div>

                <span className="shrink-0 text-[11px] text-khaki">
                  {item.duration}
                </span>
              </div>
            ))}

          </div>
        </article>

        {/* Subject Progress */}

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

            {subjects.map((subject) => (
              <div key={subject}>
                <div className="mb-2 flex justify-between text-xs">
                  <span className="font-malayalam">
                    {subject}
                  </span>

                  <span className="text-muted">
                    0%
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-military" />
              </div>
            ))}

          </div>
        </article>

      </section>

      {/* Quick Actions */}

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

      {/* Mithra AI */}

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

      <footer className="py-3 text-center text-[10px] tracking-widest text-muted">
        ONE MISSION. ONE DREAM. ONE UNIFORM.
      </footer>

    </motion.div>
  );
}