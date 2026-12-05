export const STUDY_CONFIG = {
  missionName: "MISSION 150",

  startDate: "2026-12-01",

  totalDays: 150,

  dailyMinutes: 240,

  examTypes: ["CPO", "APB"],

  language: "ml",

  targetYear: 2027,

  phases: [
    {
      id: 1,
      name: "Foundation",
      nameMl: "അടിസ്ഥാന പഠനം",
      startDay: 1,
      endDay: 30,
    },
    {
      id: 2,
      name: "Knowledge Building",
      nameMl: "വിശദമായ പഠനം",
      startDay: 31,
      endDay: 60,
    },
    {
      id: 3,
      name: "Syllabus Completion",
      nameMl: "സിലബസ് പൂർത്തിയാക്കൽ",
      startDay: 61,
      endDay: 90,
    },
    {
      id: 4,
      name: "Exam Preparation",
      nameMl: "പരീക്ഷാ പരിശീലനം",
      startDay: 91,
      endDay: 120,
    },
    {
      id: 5,
      name: "Final Mission",
      nameMl: "അന്തിമ പരിശീലനം",
      startDay: 121,
      endDay: 150,
    },
  ],
} as const;