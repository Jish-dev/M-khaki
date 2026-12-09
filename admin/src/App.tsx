import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
  Outlet,
} from "react-router-dom";

import AuthProvider from
  "./context/AuthProvider";

import ProtectedRoute from
  "./components/auth/ProtectedRoute";

import AdminLayout from
  "./layouts/AdminLayout";

import Login from "./pages/Login";

import Dashboard from "./pages/Dashboard";

import Subjects from "./pages/Subjects";

import Topics from "./pages/Topics";

import LessonStudio from
  "./pages/LessonStudio";

import LessonEditor from
  "./pages/LessonEditor";

import Verification from
  "./pages/Verification";

import ContentReview from
  "./pages/ContentReview";

import PendingPage from
  "./pages/PendingPage";

import {
  adminNavigation,
} from "./config/navigation";

import MithraAI from "./pages/MithraAI";
import SourceLibrary from "./pages/SourceLibrary";
import BulkImport from "./pages/BulkImport";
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
// ROUTER
// ========================================

const router = createBrowserRouter([
  {
    element: <RootLayout />,

    children: [
      {
        path: "/login",
        element: <Login />,
      },

      {
        element: <ProtectedRoute />,

        children: [
          {
            element: <AdminLayout />,

            children: [
              {
                index: true,
                element: <Dashboard />,
              },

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

              // ========================================
              // VERIFICATION MODULE
              // ========================================

              {
                path: "verification",
                element: <Verification />,
              },

              {
                path: "verification/:topicId",
                element: <ContentReview />,
              },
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

              // ========================================
              // FUTURE MODULES
              // ========================================

              ...adminNavigation
                .filter(
                  (item) =>
                    ![
                      "/",
                      "/subjects",
                      "/topics",
                      "/lessons",
                      "/verification",
                      "/mithra",
                      "/sources",
                    ].includes(item.path)
                )
                .map((item) => ({
                  path: item.path.replace(/^\//, ""),
                  element: <PendingPage title={item.name} />,
                })),

              // ========================================
              // FALLBACK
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

export default function App() {
  return (
    <RouterProvider router={router} />
  );
}