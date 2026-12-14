
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
  Outlet,
} from "react-router-dom";

// ========================================
// CONTEXT PROVIDERS
// ========================================

import AuthProvider from "./context/AuthProvider";
import PlatformSettingsProvider from "./context/PlatformSettingsProvider";

// ========================================
// AUTHENTICATION
// ========================================

import ProtectedRoute from "./components/auth/ProtectedRoute";

// ========================================
// LAYOUTS
// ========================================

import AdminLayout from "./layouts/AdminLayout";
import SettingsLayout from "./layouts/SettingsLayout";

// ========================================
// CORE PAGES
// ========================================

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import PendingPage from "./pages/PendingPage";

// ========================================
// CONTENT MANAGEMENT
// ========================================

import Subjects from "./pages/Subjects";
import Topics from "./pages/Topics";
import LessonStudio from "./pages/LessonStudio";
import LessonEditor from "./pages/LessonEditor";
import Verification from "./pages/Verification";
import ContentReview from "./pages/ContentReview";

// ========================================
// INTELLIGENCE MODULES
// ========================================

import MithraAI from "./pages/MithraAI";
import SourceLibrary from "./pages/SourceLibrary";
import BulkImport from "./pages/BulkImport";

// ========================================
// SYSTEM SETTINGS
// ========================================

import GeneralSettings from "./pages/settings/GeneralSettings";
import AccountSettings from "./pages/settings/AccountSettings";
import StudentAccountSettings from "./pages/settings/StudentAccountSettings";
import MissionSettings from "./pages/settings/MissionSettings";
import MithraSettings from "./pages/settings/MithraSettings";
import SettingsPending from "./components/settings/SettingsPending";
import LearningSettings from "./pages/settings/LearningSettings";
import SecuritySettings from "./pages/settings/SecuritySettings";
import DataManagement from "./pages/settings/DataManagement";
import AuditLogs from "./pages/settings/AuditLogs";
import SystemHealth from "./pages/settings/SystemHealth";
// ========================================
// NAVIGATION CONFIGURATION
// ========================================

import { adminNavigation } from "./config/navigation";

// ========================================
// ROOT LAYOUT
// ========================================

function RootLayout() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

// ========================================
// IMPLEMENTED ROUTES
// ========================================

const implementedRoutes = new Set([
  "/",
  "/subjects",
  "/topics",
  "/lessons",
  "/verification",
  "/mithra",
  "/sources",
  "/bulk-import",
  "/settings",
]);

// ========================================
// CONTENT MANAGEMENT ROUTES
// ========================================

const contentRoutes = [
  {
    path: "subjects",
    element: <Subjects />,
  },
  {
    path: "topics",
    element: <Topics />,
  },
  {
    path: "lessons",
    element: <LessonStudio />,
  },
  {
    path: "topics/:topicId/lesson",
    element: <LessonEditor />,
  },
  {
    path: "verification",
    element: <Verification />,
  },
  {
    path: "verification/:topicId",
    element: <ContentReview />,
  },
];

// ========================================
// INTELLIGENCE ROUTES
// ========================================

const intelligenceRoutes = [
  {
    path: "mithra",
    element: <MithraAI />,
  },
  {
    path: "sources",
    element: <SourceLibrary />,
  },
  {
    path: "bulk-import",
    element: <BulkImport />,
  },
];

// ========================================
// SYSTEM SETTINGS ROUTES
// ========================================

const settingsRoutes = [
  {
    index: true as const,
    element: (
      <Navigate
        to="general"
        replace
      />
    ),
  },

  // ----------------------------------------
  // PLATFORM SETTINGS
  // ----------------------------------------

  {
    path: "general",
    element: <GeneralSettings />,
  },
  {
    path: "admin-account",
    element: <AccountSettings />,
  },
  {
    path: "student-account",
    element: <StudentAccountSettings />,
  },

  // ----------------------------------------
  // MISSION & LEARNING
  // ----------------------------------------

  {
    path: "mission",
    element: <MissionSettings />,
  },
  {
    path: "learning",
    element: <LearningSettings />,
  },
  {
    path: "mithra",
    element: <MithraSettings />,
  },
  // ----------------------------------------
  // SYSTEM MANAGEMENT
  // ----------------------------------------

  {
    path: "security",
    element: <SecuritySettings />,
  },
  {
    path: "data",
    element: <DataManagement />,
  },
  {
    path: "audit",
    element: <AuditLogs />,
  },
  {
    path: "health",
    element: <SystemHealth />,
  },
];

// ========================================
// FUTURE MODULE ROUTES
// ========================================

const futureRoutes = adminNavigation
  .filter(
    (item) =>
      !implementedRoutes.has(item.path)
  )
  .map((item) => ({
    path: item.path.replace(/^\//, ""),

    element: (
      <PendingPage title={item.name} />
    ),
  }));

// ========================================
// APPLICATION ROUTER
// ========================================

const router = createBrowserRouter([
  {
    element: <RootLayout />,

    children: [
      // ========================================
      // PUBLIC ROUTES
      // ========================================

      {
        path: "/login",
        element: <Login />,
      },

      // ========================================
      // PROTECTED ADMIN ROUTES
      // ========================================

      {
        element: <ProtectedRoute />,

        children: [
          {
            element: <AdminLayout />,

            children: [
              // --------------------------------
              // COMMAND CENTRE
              // --------------------------------

              {
                index: true,
                element: <Dashboard />,
              },

              // --------------------------------
              // CONTENT MANAGEMENT
              // --------------------------------

              ...contentRoutes,

              // --------------------------------
              // INTELLIGENCE MODULES
              // --------------------------------

              ...intelligenceRoutes,

              // --------------------------------
              // SYSTEM SETTINGS
              // --------------------------------

              {
                path: "settings",
                element: <SettingsLayout />,
                children: settingsRoutes,
              },

              // --------------------------------
              // FUTURE MODULES
              // --------------------------------

              ...futureRoutes,

              // --------------------------------
              // FALLBACK ROUTE
              // --------------------------------

              {
                path: "*",
                element: (
                  <Navigate
                    to="/"
                    replace
                  />
                ),
              },
            ],
          },
        ],
      },
    ],
  },
]);

// ========================================
// APPLICATION ROOT
// ========================================

export default function App() {
  return (
    <PlatformSettingsProvider>
      <RouterProvider router={router} />
    </PlatformSettingsProvider>
  );
}
