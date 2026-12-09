
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from "react-router-dom";

import {
  Shield,
  ArrowLeft,
} from "lucide-react";

// ========================================
// GLOBAL PROVIDERS
// ========================================

import PlatformSettingsProvider from
  "./context/PlatformSettingsProvider";

// ========================================
// LAYOUTS
// ========================================

import MainLayout from "./layouts/MainLayout";

// ========================================
// PAGES
// ========================================

import Dashboard from "./pages/Dashboard";

import Mission150 from "./pages/Mission150";

import KnowledgeBase from "./pages/KnowledgeBase";

import SubjectDetails from "./pages/SubjectDetails";

import TopicLearning from "./pages/TopicLearning";

// ========================================
// NAVIGATION CONFIGURATION
// ========================================

import { navigation } from "./config/navigation";

// ========================================
// IMPLEMENTED ROUTES
// ========================================

const implementedRoutes = [
  "/",
  "/mission",
  "/knowledge",
];

// ========================================
// PENDING PAGE
// ========================================

function PendingPage({
  title,
}: {
  title: string;
}) {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center text-center">

      <Shield
        size={64}
        strokeWidth={1.2}
        className="mb-6 text-khaki"
      />

      <h1 className="font-heading text-4xl font-bold text-khaki">
        {title}
      </h1>

      <p className="mt-3 text-sm text-muted">
        This module is under development.
      </p>

      <Link
        to="/"
        className="mt-6 flex items-center gap-2 rounded-lg bg-military px-5 py-3 text-sm"
      >
        <ArrowLeft size={16} />

        Command Centre
      </Link>

    </div>
  );
}

// ========================================
// APPLICATION ROUTES
// ========================================

export default function App() {
  return (
    <PlatformSettingsProvider>

      <BrowserRouter>

        <Routes>

          <Route element={<MainLayout />}>

            {/* COMMAND CENTRE */}

            <Route
              index
              element={<Dashboard />}
            />

            {/* MISSION 150 */}

            <Route
              path="mission"
              element={<Mission150 />}
            />

            {/* KNOWLEDGE BASE */}

            <Route
              path="knowledge"
              element={<KnowledgeBase />}
            />

            {/* SUBJECT DETAILS */}

            <Route
              path="knowledge/:slug"
              element={<SubjectDetails />}
            />

            {/* TOPIC LEARNING */}

            <Route
              path="knowledge/topic/:topicId"
              element={<TopicLearning />}
            />

            {/* UPCOMING MODULES */}

            {navigation
              .filter(
                (item) =>
                  !implementedRoutes.includes(
                    item.path
                  )
              )
              .map((item) => (
                <Route
                  key={item.path}
                  path={item.path.replace(
                    /^\//,
                    ""
                  )}
                  element={
                    <PendingPage
                      title={item.name}
                    />
                  }
                />
              ))}

            {/* PAGE NOT FOUND */}

            <Route
              path="*"
              element={
                <PendingPage
                  title="Page Not Found"
                />
              }
            />

          </Route>

        </Routes>

      </BrowserRouter>

    </PlatformSettingsProvider>
  );
}
