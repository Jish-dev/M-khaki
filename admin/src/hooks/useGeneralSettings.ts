
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import axios from "axios";

import {
  getGeneralSettings,
  updateGeneralSettings,
} from "../services/settingsService";

import {
  getApiError,
} from "../services/api";

import {
  createSettingsForm,
} from "../types/settings";

import usePlatformSettings from "./usePlatformSettings";

import type {
  BrandingSettings,
  RegionalSettings,
  GeneralSettingsForm,
  PlatformSettings,
  SettingsFieldErrors,
  SettingsValidationError,
  UpdateGeneralSettingsPayload,
} from "../types/settings";

// ========================================
// VALIDATION
// ========================================

function validateForm(
  form: GeneralSettingsForm
): SettingsFieldErrors {
  const errors: SettingsFieldErrors = {};

  const branding = form.branding;

  if (!branding.applicationName.trim()) {
    errors["branding.applicationName"] =
      "Application name is required.";
  } else if (
    branding.applicationName.trim().length > 100
  ) {
    errors["branding.applicationName"] =
      "Maximum 100 characters allowed.";
  }

  if (branding.tagline.trim().length > 200) {
    errors["branding.tagline"] =
      "Maximum 200 characters allowed.";
  }

  if (branding.taglineMl.trim().length > 200) {
    errors["branding.taglineMl"] =
      "Maximum 200 characters allowed.";
  }

  if (
    branding.description.trim().length > 1000
  ) {
    errors["branding.description"] =
      "Maximum 1000 characters allowed.";
  }

  if (
    !Number.isInteger(
      branding.establishedYear
    ) ||
    branding.establishedYear < 2000 ||
    branding.establishedYear > 2100
  ) {
    errors["branding.establishedYear"] =
      "Enter a valid year between 2000 and 2100.";
  }

  return errors;
}

// ========================================
// NORMALIZE FORM
// ========================================

function normalizeForm(
  form: GeneralSettingsForm
): GeneralSettingsForm {
  return {
    branding: {
      applicationName:
        form.branding.applicationName.trim(),

      tagline:
        form.branding.tagline.trim(),

      taglineMl:
        form.branding.taglineMl.trim(),

      description:
        form.branding.description.trim(),

      establishedYear:
        form.branding.establishedYear,
    },

    regional: {
      ...form.regional,
    },
  };
}

// ========================================
// DETECT CHANGES
// ========================================

function buildUpdatePayload(
  form: GeneralSettingsForm,
  settings: PlatformSettings
): UpdateGeneralSettingsPayload {
  const normalized = normalizeForm(form);

  const branding: Partial<BrandingSettings> =
    {};

  const regional: Partial<RegionalSettings> =
    {};

  if (
    normalized.branding.applicationName !==
    settings.branding.applicationName
  ) {
    branding.applicationName =
      normalized.branding.applicationName;
  }

  if (
    normalized.branding.tagline !==
    settings.branding.tagline
  ) {
    branding.tagline =
      normalized.branding.tagline;
  }

  if (
    normalized.branding.taglineMl !==
    settings.branding.taglineMl
  ) {
    branding.taglineMl =
      normalized.branding.taglineMl;
  }

  if (
    normalized.branding.description !==
    settings.branding.description
  ) {
    branding.description =
      normalized.branding.description;
  }

  if (
    normalized.branding.establishedYear !==
    settings.branding.establishedYear
  ) {
    branding.establishedYear =
      normalized.branding.establishedYear;
  }

  if (
    normalized.regional.dateFormat !==
    settings.regional.dateFormat
  ) {
    regional.dateFormat =
      normalized.regional.dateFormat;
  }

  return {
    expectedVersion: settings.version,

    ...(Object.keys(branding).length > 0
      ? { branding }
      : {}),

    ...(Object.keys(regional).length > 0
      ? { regional }
      : {}),
  };
}

// ========================================
// HOOK
// ========================================

export default function useGeneralSettings() {
  const { applySavedSettings } = usePlatformSettings();

  const [settings, setSettings] =
    useState<PlatformSettings | null>(
      null
    );

  const [form, setForm] =
    useState<GeneralSettingsForm | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [conflict, setConflict] =
    useState(false);

  const [fieldErrors, setFieldErrors] =
    useState<SettingsFieldErrors>({});

  const mountedRef = useRef(false);

  const busyRef = useRef(false);

  const requestIdRef = useRef(0);

  const controllerRef =
    useRef<AbortController | null>(
      null
    );

  // ========================================
  // DERIVED STATE
  // ========================================

  const isDirty =
    settings !== null &&
    form !== null &&
    JSON.stringify(form) !==
      JSON.stringify(
        createSettingsForm(settings)
      );

  const busy =
    loading || refreshing || saving;

  const canSave =
    Boolean(settings) &&
    Boolean(form) &&
    isDirty &&
    !busy &&
    !conflict;

  // ========================================
  // LOAD SETTINGS
  // ========================================

  const loadSettings = useCallback(
    async (initial = false) => {
      if (busyRef.current) return;

      busyRef.current = true;

      const requestId =
        ++requestIdRef.current;

      controllerRef.current?.abort();

      const controller =
        new AbortController();

      controllerRef.current =
        controller;

      if (initial) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");
      setNotice("");

      try {
        const data =
          await getGeneralSettings(
            controller.signal
          );

        if (
          !mountedRef.current ||
          requestId !== requestIdRef.current
        ) {
          return;
        }

        setSettings(data);

        applySavedSettings(data);

        setForm(
          createSettingsForm(data)
        );

        setFieldErrors({});

        setConflict(false);
      } catch (error) {
        if (
          !mountedRef.current ||
          requestId !== requestIdRef.current ||
          controller.signal.aborted
        ) {
          return;
        }

        setError(
          getApiError(
            error,
            "Unable to load general settings."
          )
        );
      } finally {
        if (
          requestId === requestIdRef.current
        ) {
          busyRef.current = false;

          if (mountedRef.current) {
            setLoading(false);

            setRefreshing(false);
          }
        }
      }
    },
    [applySavedSettings]
  );

  // ========================================
  // INITIAL FETCH
  // ========================================

  useEffect(() => {
    mountedRef.current = true;

    void loadSettings(true);

    return () => {
      mountedRef.current = false;

      requestIdRef.current += 1;

      controllerRef.current?.abort();

      busyRef.current = false;
    };
  }, [loadSettings]);

  // ========================================
  // BROWSER EXIT PROTECTION
  // ========================================

  useEffect(() => {
    if (!isDirty && !saving) return;

    const handleBeforeUnload = (
      event: BeforeUnloadEvent
    ) => {
      event.preventDefault();

      event.returnValue = "";
    };

    window.addEventListener(
      "beforeunload",
      handleBeforeUnload
    );

    return () => {
      window.removeEventListener(
        "beforeunload",
        handleBeforeUnload
      );
    };
  }, [isDirty, saving]);

  // ========================================
  // CLEAR FIELD ERROR
  // ========================================

  function clearFieldError(
    field: string
  ) {
    setFieldErrors((previous) => {
      const next = { ...previous };

      delete next[field];

      return next;
    });
  }

  // ========================================
  // UPDATE BRANDING FIELD
  // ========================================

  function updateBranding<
    K extends keyof BrandingSettings
  >(
    field: K,
    value: BrandingSettings[K]
  ) {
    if (busyRef.current) return;

    setForm((previous) =>
      previous
        ? {
            ...previous,

            branding: {
              ...previous.branding,

              [field]: value,
            },
          }
        : previous
    );

    clearFieldError(
      `branding.${field}`
    );

    setNotice("");
  }

  // ========================================
  // UPDATE REGIONAL FIELD
  // ========================================

  function updateRegional<
    K extends keyof RegionalSettings
  >(
    field: K,
    value: RegionalSettings[K]
  ) {
    if (busyRef.current) return;

    setForm((previous) =>
      previous
        ? {
            ...previous,

            regional: {
              ...previous.regional,

              [field]: value,
            },
          }
        : previous
    );

    clearFieldError(
      `regional.${field}`
    );

    setNotice("");
  }

  // ========================================
  // RESET FORM
  // ========================================

  function resetChanges() {
    if (
      !settings ||
      busyRef.current
    ) {
      return;
    }

    if (
      isDirty &&
      !window.confirm(
        "Discard all unsaved changes?"
      )
    ) {
      return;
    }

    setForm(
      createSettingsForm(settings)
    );

    setFieldErrors({});

    if (!conflict) {
      setError("");
    }

    setNotice(
      "Unsaved changes discarded."
    );
  }

  // ========================================
  // REFRESH SETTINGS
  // ========================================

  async function refreshSettings() {
    if (busyRef.current) return;

    if (
      isDirty &&
      !window.confirm(
        "Reload settings and discard unsaved changes?"
      )
    ) {
      return;
    }

    await loadSettings(
      settings === null
    );
  }

  // ========================================
  // SAVE SETTINGS
  // ========================================

  async function saveSettings() {
    if (
      !settings ||
      !form ||
      !canSave ||
      busyRef.current
    ) {
      return;
    }

    const errors = validateForm(form);

    setFieldErrors(errors);

    setError("");

    setNotice("");

    if (
      Object.keys(errors).length > 0
    ) {
      setError(
        "Please correct the highlighted fields."
      );

      return;
    }

    const payload =
      buildUpdatePayload(
        form,
        settings
      );

    if (
      !payload.branding &&
      !payload.regional
    ) {
      setForm(
        createSettingsForm(settings)
      );

      setNotice(
        "No changes to save."
      );

      return;
    }

    busyRef.current = true;

    setSaving(true);

    try {
      const response =
        await updateGeneralSettings(
          payload
        );

      if (!mountedRef.current) return;

      setSettings(response.data);

      applySavedSettings(response.data);

      setForm(
        createSettingsForm(
          response.data
        )
      );

      setConflict(false);

      setFieldErrors({});

      setNotice(
        response.message ??
          "Settings saved successfully."
      );
    } catch (error) {
      if (!mountedRef.current) return;

      if (axios.isAxiosError(error)) {
        if (
          error.response?.status === 409
        ) {
          setConflict(true);

          setError(
            "Settings were updated elsewhere. Reload the latest settings before saving again."
          );

          return;
        }

        if (
          error.response?.status === 400
        ) {
          const validationErrors =
            error.response.data?.errors;

          if (
            Array.isArray(
              validationErrors
            )
          ) {
            const mappedErrors:
              SettingsFieldErrors = {};

            validationErrors.forEach(
              (
                item: SettingsValidationError
              ) => {
                if (
                  typeof item.field ===
                    "string" &&
                  typeof item.message ===
                    "string"
                ) {
                  mappedErrors[item.field] =
                    item.message;
                }
              }
            );

            setFieldErrors(
              mappedErrors
            );
          }
        }

        // The server may have saved the
        // update even if its response was lost.

        if (
          !error.response ||
          error.response.status >= 500
        ) {
          setConflict(true);

          setError(
            "The save result could not be confirmed. Reload settings before trying again."
          );

          return;
        }
      }

      setError(
        getApiError(
          error,
          "Unable to save settings."
        )
      );
    } finally {
      busyRef.current = false;

      if (mountedRef.current) {
        setSaving(false);
      }
    }
  }

  return {
    settings,
    form,

    loading,
    refreshing,
    saving,
    busy,

    error,
    notice,
    conflict,
    fieldErrors,

    isDirty,
    canSave,

    updateBranding,
    updateRegional,

    resetChanges,
    refreshSettings,
    saveSettings,
  };
}
