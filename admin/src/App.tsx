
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

import PlatformSettingsProvider from
  "./context/PlatformSettingsProvider";

// ========================================
// AUTHENTICATION
// ========================================

import ProtectedRoute from
  "./components/auth/ProtectedRoute";

// ========================================
// LAYOUTS
// ========================================

import AdminLayout from "./layouts/AdminLayout";

import SettingsLayout from "./layouts/SettingsLayout";

// ========================================
// PAGES
// ========================================

import Login from "./pages/Login";

import Dashboard from "./pages/Dashboard";

import Subjects from "./pages/Subjects";

import Topics from "./pages/Topics";

import LessonStudio from "./pages/LessonStudio";

import LessonEditor from "./pages/LessonEditor";

import Verification from "./pages/Verification";

import ContentReview from "./pages/ContentReview";

import MithraAI from "./pages/MithraAI";

import SourceLibrary from "./pages/SourceLibrary";

import BulkImport from "./pages/BulkImport";

import PendingPage from "./pages/PendingPage";

import AccountSettings from
  "./pages/settings/AccountSettings";
// ========================================
// SETTINGS
// ========================================

import GeneralSettings from
  "./pages/settings/GeneralSettings";

import SettingsPending from
  "./components/settings/SettingsPending";

// ========================================
// NAVIGATION CONFIGURATION
// ========================================

import {
  adminNavigation,
} from "./config/navigation";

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

const implementedRoutes = [
  "/",
  "/subjects",
  "/topics",
  "/lessons",
  "/verification",
  "/mithra",
  "/sources",
  "/bulk-import",
  "/settings",
];

// ========================================
// ROUTER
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
              // ========================================
              // COMMAND CENTRE
              // ========================================

              {
                index: true,
                element: <Dashboard />,
              },

              // ========================================
              // SUBJECT MANAGEMENT
              // ========================================

              {
                path: "subjects",
                element: <Subjects />,
              },

              // ========================================
              // TOPIC MANAGEMENT
              // ========================================

              {
                path: "topics",
                element: <Topics />,
              },

              // ========================================
              // LESSON STUDIO
              // ========================================

              {
                path: "lessons",
                element: <LessonStudio />,
              },

              {
                path: "topics/:topicId/lesson",
                element: <LessonEditor />,
              },

              // ========================================
              // CONTENT VERIFICATION
              // ========================================

              {
                path: "verification",
                element: <Verification />,
              },

              {
                path: "verification/:topicId",
                element: <ContentReview />,
              },

              // ========================================
              // MITHRA AI
              // ========================================

              {
                path: "mithra",
                element: <MithraAI />,
              },

              // ========================================
              // SOURCE LIBRARY
              // ========================================

              {
                path: "sources",
                element: <SourceLibrary />,
              },

              // ========================================
              // BULK IMPORT
              // ========================================

              {
                path: "bulk-import",
                element: <BulkImport />,
              },

              // ========================================
              // SYSTEM SETTINGS
              // ========================================

              {
                path: "settings",

                element: <SettingsLayout />,

                children: [
                  {
                    index: true,

                    element: (
                      <Navigate
                        to="general"
                        replace
                      />
                    ),
                  },

                  // GENERAL SETTINGS

                  {
                    path: "general",
                    element: <GeneralSettings />,
                  },

                  // ADMIN ACCOUNT SETTINGS

                  // ADMIN ACCOUNT SETTINGS

                  {
                    path: "admin-account",
                    element: <AccountSettings />,
                  },

                  // STUDENT ACCOUNT MANAGEMENT

                  {
                    path: "student-account",
                    element: <SettingsPending />,
                  },

                  // MISSION CONFIGURATION

                  {
                    path: "mission",
                    element: <SettingsPending />,
                  },

                  // LEARNING SETTINGS

                  {
                    path: "learning",
                    element: <SettingsPending />,
                  },

                  // MITHRA AI CONFIGURATION

                  {
                    path: "mithra",
                    element: <SettingsPending />,
                  },

                  // SECURITY SETTINGS

                  {
                    path: "security",
                    element: <SettingsPending />,
                  },

                  // DATA MANAGEMENT

                  {
                    path: "data",
                    element: <SettingsPending />,
                  },

                  // ACTIVITY & AUDIT LOGS

                  {
                    path: "audit",
                    element: <SettingsPending />,
                  },

                  // SYSTEM HEALTH

                  {
                    path: "health",
                    element: <SettingsPending />,
                  },
                ],
              },

              // ========================================
              // FUTURE MODULES
              // ========================================

              ...adminNavigation
                .filter(
                  (item) =>
                    !implementedRoutes.includes(
                      item.path
                    )
                )
                .map((item) => ({
                  path: item.path.replace(
                    /^\//,
                    ""
                  ),

                  element: (
                    <PendingPage
                      title={item.name}
                    />
                  ),
                })),

              // ========================================
              // FALLBACK ROUTE
              // ========================================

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
