
import { useState } from "react";

import type { FormEvent } from "react";

import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  Star,
  Shield,
} from "lucide-react";

import { motion } from "motion/react";

import BrandLogo from "../components/BrandLogo";

import { useAuth } from "../hooks/useAuth";

import usePlatformSettings from
  "../hooks/usePlatformSettings";

import {
  getApiError,
} from "../services/api";

// ========================================
// ADMIN LOGIN
// ========================================

export default function Login() {
  const navigate = useNavigate();

  const {
    login,
    loading,
    isAuthenticated,
  } = useAuth();

  // GLOBAL PLATFORM BRANDING

  const { branding } = usePlatformSettings();

  const currentYear = new Date().getFullYear();

  // ========================================
  // FORM STATE
  // ========================================

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  // ========================================
  // LOGIN SUBMISSION
  // ========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submitting) return;

    setError("");
    setSubmitting(true);

    try {
      await login({
        email,
        password,
      });

      navigate("/", {
        replace: true,
      });
    } catch (error) {
      setError(
        getApiError(
          error,
          "Unable to sign in."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ========================================
  // AUTHENTICATION LOADING
  // ========================================

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoaderCircle
          className="animate-spin text-khaki"
        />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // ========================================
  // LOGIN PAGE
  // ========================================

  return (
    <main className="min-h-screen bg-olive grid lg:grid-cols-2">

      {/* LEFT BRAND PANEL */}

      <section className="hidden lg:flex relative overflow-hidden bg-military flex-col items-center justify-center p-12">

        {/* BACKGROUND PATTERN */}

        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,#C3B091_1px,transparent_1px)] bg-size-[24px_24px]" />

        {/* BRAND LOGO */}

        <div className="absolute top-8 left-8 right-8">
          <BrandLogo />
        </div>

        {/* MAIN BRAND IDENTITY */}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative text-center w-full min-w-0"
        >

          {/* SHIELD EMBLEM */}

          <div className="relative mx-auto w-48 h-48 flex items-center justify-center">

            <Shield
              size={180}
              strokeWidth={0.8}
              className="text-khaki"
            />

            <Star
              size={65}
              strokeWidth={1}
              fill="currentColor"
              className="absolute text-khaki"
            />

          </div>

          {/* DYNAMIC APPLICATION NAME */}

          <h1 className="font-heading text-7xl font-bold tracking-wide wrap-break-word">
            {branding.applicationName}
          </h1>

          {/* DYNAMIC ENGLISH TAGLINE */}

          {branding.tagline && (
            <p className="text-khaki text-sm tracking-[0.3em] mt-3 uppercase wrap-break-word">
              {branding.tagline}
            </p>
          )}

          {/* DYNAMIC MALAYALAM TAGLINE */}

          {branding.taglineMl && (
            <p className="font-malayalam text-lg mt-8 text-cream/80 wrap-break-word">
              {branding.taglineMl}
            </p>
          )}

        </motion.div>

        {/* BRAND VALUES */}

        <div className="absolute bottom-8 text-xs tracking-widest text-khaki">
          DISCIPLINE • DEDICATION • SUCCESS
        </div>

      </section>

      {/* LOGIN FORM PANEL */}

      <section className="flex items-center justify-center px-6 py-12">

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >

          {/* MOBILE BRAND LOGO */}

          <div className="lg:hidden mb-12">
            <BrandLogo />
          </div>

          {/* ADMIN ACCESS ICON */}

          <div className="w-14 h-14 bg-panel border border-military rounded-2xl flex items-center justify-center mb-6">

            <ShieldCheck
              size={28}
              className="text-khaki"
            />

          </div>

          {/* LOGIN HEADER */}

          <p className="text-xs text-khaki font-semibold tracking-[0.2em] mb-2">
            AUTHORIZED PERSONNEL ONLY
          </p>

          <h2 className="font-heading text-5xl font-bold">
            Admin Access
          </h2>

          <p className="text-muted text-sm mt-3 mb-8">
            Sign in to manage your mission.
          </p>

          {/* LOGIN FORM */}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* ERROR MESSAGE */}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-300 text-sm"
              >
                <AlertCircle
                  size={18}
                  className="shrink-0 mt-0.5"
                />

                <span>{error}</span>
              </div>
            )}

            {/* EMAIL */}

            <div>
              <label
                htmlFor="admin-email"
                className="text-sm font-medium block mb-2"
              >
                Email address
              </label>

              <div className="relative">

                <Mail
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted z-10"
                />

                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  placeholder="admin@missionkhaki.com"
                  autoComplete="username"
                  required
                  disabled={submitting}
                  className="admin-input w-full pl-[48px]! pr-4!"
                />

              </div>
            </div>

            {/* PASSWORD */}

            <div>
              <label
                htmlFor="admin-password"
                className="text-sm font-medium block mb-2"
              >
                Password
              </label>

              <div className="relative">

                <LockKeyhole
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted z-10"
                />

                <input
                  id="admin-password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={submitting}
                  className="admin-input w-full pl-[48px]! pr-[48px]!"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  onClick={() =>
                    setShowPassword(
                      (previous) => !previous
                    )
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-khaki z-10 flex items-center justify-center"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>
            </div>

            {/* SUBMIT BUTTON */}

            <button
              type="submit"
              disabled={submitting}
              className="admin-primary-button w-full mt-2"
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    size={19}
                    className="animate-spin"
                  />

                  Authenticating...
                </>
              ) : (
                <>
                  Access Control Room

                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          {/* AUTHENTICATION LABEL */}

          <div className="flex items-center justify-center gap-2 text-xs text-muted mt-8">

            <LockKeyhole size={13} />

            Administrator authentication

          </div>

          {/* DYNAMIC BRAND FOOTER */}

          <div className="border-t border-military mt-10 pt-5 text-center">

            <p className="text-xs text-muted wrap-break-word">
              {branding.applicationName} © {currentYear}
            </p>

            <p className="text-[10px] tracking-widest text-khaki/60 mt-2">
              EST. {branding.establishedYear} | TARGET 2027
            </p>

          </div>

        </motion.div>

      </section>

    </main>
  );
}
