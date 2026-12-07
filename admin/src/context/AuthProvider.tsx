import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import type {
  ReactNode,
} from "react";

import {
  AuthContext,
} from "./authContext";

import {
  ADMIN_TOKEN_KEY,
  AUTH_EXPIRED_EVENT,
} from "../services/api";

import {
  loginAdmin,
  getAdminProfile,
} from "../services/authService";

import type {
  AdminUser,
  LoginCredentials,
} from "../types/auth";

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] =
    useState<AdminUser | null>(null);

  const [loading, setLoading] =
    useState(true);

  const sessionVersion = useRef(0);

  // ========================================
  // LOGOUT
  // ========================================

  const logout = useCallback(() => {
    sessionVersion.current += 1;

    localStorage.removeItem(
      ADMIN_TOKEN_KEY
    );

    setUser(null);
    setLoading(false);
  }, []);

  // ========================================
  // RESTORE SESSION
  // ========================================

  useEffect(() => {
    let active = true;

    const version =
      ++sessionVersion.current;

    const restoreSession = async () => {
      const token = localStorage.getItem(
        ADMIN_TOKEN_KEY
      );

      if (!token) {
        if (active) {
          setLoading(false);
        }

        return;
      }

      try {
        const profile =
          await getAdminProfile();

        if (
          active &&
          version === sessionVersion.current
        ) {
          setUser(profile);
        }
      } catch {
        if (
          active &&
          version === sessionVersion.current
        ) {
          logout();
        }
      } finally {
        if (
          active &&
          version === sessionVersion.current
        ) {
          setLoading(false);
        }
      }
    };

    void restoreSession();

    window.addEventListener(
      AUTH_EXPIRED_EVENT,
      logout
    );

    const handleStorage = (
      event: StorageEvent
    ) => {
      if (
        event.key === ADMIN_TOKEN_KEY ||
        event.key === null
      ) {
        sessionVersion.current += 1;

        setUser(null);
        setLoading(false);
      }
    };

    window.addEventListener(
      "storage",
      handleStorage
    );

    return () => {
      active = false;

      window.removeEventListener(
        AUTH_EXPIRED_EVENT,
        logout
      );

      window.removeEventListener(
        "storage",
        handleStorage
      );
    };
  }, [logout]);

  // ========================================
  // LOGIN
  // ========================================

  const login = useCallback(
    async (
      credentials: LoginCredentials
    ) => {
      const version =
        ++sessionVersion.current;

      const result =
        await loginAdmin(credentials);

      if (
        version !== sessionVersion.current
      ) {
        throw new Error(
          "Login session changed. Please retry."
        );
      }

      localStorage.setItem(
        ADMIN_TOKEN_KEY,
        result.token
      );

      setUser(result.user);
      setLoading(false);
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,

        isAuthenticated:
          user?.role === "admin",

        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}