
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
  AdminProfileUpdate,
  LoginCredentials,
} from "../types/auth";

interface AuthProviderProps {
  children: ReactNode;
}

// ========================================
// ADMIN ID HELPER
// ========================================

function getAdminId(
  user: AdminUser | null
): string | null {
  return user?.id ?? user?._id ?? null;
}

// ========================================
// AUTH PROVIDER
// ========================================

export default function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] =
    useState<AdminUser | null>(null);

  const [loading, setLoading] =
    useState(true);

  const userRef =
    useRef<AdminUser | null>(null);

  const sessionVersion = useRef(0);

  const profileVersion = useRef(0);

  const mountedRef = useRef(false);

  // ========================================
  // SYNCHRONIZE USER STATE
  // ========================================

  const syncUser = useCallback(
    (nextUser: AdminUser | null) => {
      userRef.current = nextUser;
      setUser(nextUser);
    },
    []
  );

  // ========================================
  // LOGOUT
  // ========================================

  const logout = useCallback(() => {
    sessionVersion.current += 1;
    profileVersion.current += 1;

    localStorage.removeItem(
      ADMIN_TOKEN_KEY
    );

    syncUser(null);
    setLoading(false);
  }, [syncUser]);

  // ========================================
  // RESTORE SESSION
  // ========================================

  useEffect(() => {
    let active = true;

    mountedRef.current = true;

    const version =
      ++sessionVersion.current;

    const restoreSession = async () => {
      const token = localStorage.getItem(
        ADMIN_TOKEN_KEY
      );

      if (!token) {
        if (active) {
          syncUser(null);
          setLoading(false);
        }

        return;
      }

      try {
        const profile =
          await getAdminProfile();

        if (
          !active ||
          version !== sessionVersion.current
        ) {
          return;
        }

        if (
          profile.role !== "admin" ||
          !getAdminId(profile)
        ) {
          logout();
          return;
        }

        syncUser(profile);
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

    // AUTHENTICATION EXPIRATION

    window.addEventListener(
      AUTH_EXPIRED_EVENT,
      logout
    );

    // CROSS-TAB SESSION SYNCHRONIZATION

    const handleStorage = (
      event: StorageEvent
    ) => {
      if (
        event.key === ADMIN_TOKEN_KEY ||
        event.key === null
      ) {
        sessionVersion.current += 1;
        profileVersion.current += 1;

        syncUser(null);
        setLoading(false);
      }
    };

    window.addEventListener(
      "storage",
      handleStorage
    );

    return () => {
      active = false;

      mountedRef.current = false;

      sessionVersion.current += 1;
      profileVersion.current += 1;

      window.removeEventListener(
        AUTH_EXPIRED_EVENT,
        logout
      );

      window.removeEventListener(
        "storage",
        handleStorage
      );
    };
  }, [logout, syncUser]);

  // ========================================
  // LOGIN
  // ========================================

  const login = useCallback(
    async (
      credentials: LoginCredentials
    ) => {
      const version =
        ++sessionVersion.current;

      profileVersion.current += 1;

      const result =
        await loginAdmin(credentials);

      if (
        !mountedRef.current ||
        version !== sessionVersion.current
      ) {
        throw new Error(
          "Login session changed. Please retry."
        );
      }

      if (
        result.user.role !== "admin" ||
        !getAdminId(result.user)
      ) {
        throw new Error(
          "Invalid administrator account."
        );
      }

      localStorage.setItem(
        ADMIN_TOKEN_KEY,
        result.token
      );

      syncUser(result.user);
      setLoading(false);
    },
    [syncUser]
  );

  // ========================================
  // REFRESH ADMIN PROFILE
  // ========================================

  const refreshProfile = useCallback(
    async (): Promise<boolean> => {
      const currentUser =
        userRef.current;

      const currentAdminId =
        getAdminId(currentUser);

      const token = localStorage.getItem(
        ADMIN_TOKEN_KEY
      );

      if (
        !mountedRef.current ||
        !currentUser ||
        currentUser.role !== "admin" ||
        !currentAdminId ||
        !token
      ) {
        return false;
      }

      const currentSession =
        sessionVersion.current;

      const requestVersion =
        ++profileVersion.current;

      try {
        const profile =
          await getAdminProfile();

        // PREVENT STALE PROFILE RESPONSES

        if (
          !mountedRef.current ||
          currentSession !==
            sessionVersion.current ||
          requestVersion !==
            profileVersion.current ||
          localStorage.getItem(
            ADMIN_TOKEN_KEY
          ) !== token
        ) {
          return false;
        }

        // VALIDATE AUTHENTICATED ACCOUNT

        if (
          profile.role !== "admin" ||
          getAdminId(profile) !==
            currentAdminId
        ) {
          logout();
          return false;
        }

        syncUser({
          ...userRef.current,
          ...profile,
        });

        return true;
      } catch {
        // Existing Axios authentication
        // interceptor handles expired sessions.

        return false;
      }
    },
    [logout, syncUser]
  );

  // ========================================
  // UPDATE GLOBAL ADMIN PROFILE
  // ========================================

  const updateProfile = useCallback(
    (profile: AdminProfileUpdate): void => {
      const currentUser =
        userRef.current;

      if (
        !mountedRef.current ||
        !currentUser ||
        currentUser.role !== "admin"
      ) {
        return;
      }

      const token = localStorage.getItem(
        ADMIN_TOKEN_KEY
      );

      if (!token) {
        return;
      }

      const currentAdminId =
        getAdminId(currentUser);

      // PREVENT OTHER ACCOUNT UPDATES

      if (
        !currentAdminId ||
        currentAdminId !== profile.id
      ) {
        return;
      }

      // INVALIDATE OLDER PROFILE REQUESTS

      profileVersion.current += 1;

      // UPDATE AUTHENTICATED USER STATE

      const updatedUser: AdminUser = {
        ...currentUser,

        name: profile.name,

        email: profile.email,

        profileImage:
          profile.profileImage ??
          currentUser.profileImage,
      };

      syncUser(updatedUser);
    },
    [syncUser]
  );

  // ========================================
  // CONTEXT PROVIDER
  // ========================================

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,

        isAuthenticated:
          user?.role === "admin",

        login,
        logout,

        refreshProfile,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
