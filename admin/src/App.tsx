import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import AuthProvider from "./context/AuthProvider";

import ProtectedRoute from "./components/auth/ProtectedRoute";

import AdminLayout from "./layouts/AdminLayout";

import Login from "./pages/Login";

import Dashboard from "./pages/Dashboard";

import PendingPage from "./pages/PendingPage";

import {
  adminNavigation,
} from "./config/navigation";

export default function App() {
  return (
    <BrowserRouter>

      <AuthProvider>

        <Routes>

          {/* PUBLIC ROUTES */}

          <Route
            path="/login"
            element={<Login />}
          />

          {/* PROTECTED ADMIN ROUTES */}

          <Route
            element={<ProtectedRoute />}
          >

            <Route
              element={<AdminLayout />}
            >

              <Route
                index
                element={<Dashboard />}
              />

              {adminNavigation
                .filter(
                  (item) =>
                    item.path !== "/"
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

              <Route
                path="*"
                element={
                  <Navigate
                    to="/"
                    replace
                  />
                }
              />

            </Route>

          </Route>

        </Routes>

      </AuthProvider>

    </BrowserRouter>
  );
}