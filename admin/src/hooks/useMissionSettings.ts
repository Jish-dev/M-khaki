
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  isAxiosError,
} from "axios";

import {
  getApiError,
} from "../services/api";

import {
  getMissionSettings,
  updateMissionSettings,
} from "../services/missionSettingsService";

import {
  calculateMissionPreview,
  cloneMissionConfiguration,
  extractMissionConfiguration,
  hasMissionConfigurationChanged,
  normalizeMissionConfiguration,
  validateMissionConfiguration,
} from "../utils/missionSettingsValidation";

import type {
  MissionConfiguration,
  MissionSettingsData,
  MissionGeneralSettings,
  MissionStudySettings,
  MissionExamSettings,
  MissionExamType,
  MissionPhase,
  MissionValidationErrors,
} from "../types/missionSettings";

// ========================================
// API ERROR RESPONSE
// ========================================

interface MissionApiError {
  message?: string;

  code?: string;

  errors?: {
    field: string;

    message: string;
  }[];
}

// ========================================
// HOOK
// ========================================

export default function useMissionSettings() {
  // ======================================
  // STATE
  // ======================================

  const [
    settings,
    setSettings,
  ] = useState<
    MissionSettingsData | null
  >(null);

  const [
    configuration,
    setConfiguration,
  ] = useState<
    MissionConfiguration | null
  >(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    refreshing,
    setRefreshing,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null
  );

  const [
    successMessage,
    setSuccessMessage,
  ] = useState<string | null>(
    null
  );

  const [
    serverErrors,
    setServerErrors,
  ] = useState<
    MissionValidationErrors
  >({});

  const [
    hasConflict,
    setHasConflict,
  ] = useState(false);

  // ======================================
  // REQUEST GUARDS
  // ======================================

  const mountedRef =
    useRef(false);

  const savingRef =
    useRef(false);

  const loadingRef =
    useRef(false);

  const requestIdRef =
    useRef(0);

  const loadControllerRef =
    useRef<AbortController | null>(
      null
    );

  // ======================================
  // APPLY SAVED SETTINGS
  // ======================================

  const applySettings =
    useCallback(
      (
        data: MissionSettingsData
      ) => {
        setSettings(data);

        setConfiguration(
          extractMissionConfiguration(
            data
          )
        );

        setServerErrors({});

        setHasConflict(false);
      },
      []
    );

  // ======================================
  // LOAD SETTINGS
  // ======================================

  const loadSettings =
    useCallback(
      async (
        isRefresh = false
      ): Promise<boolean> => {
        if (
          !mountedRef.current ||
          savingRef.current
        ) {
          return false;
        }

        loadControllerRef.current
          ?.abort();

        const controller =
          new AbortController();

        loadControllerRef.current =
          controller;

        const requestId =
          ++requestIdRef.current;

        loadingRef.current = true;

        setError(null);

        setSuccessMessage(null);

        setLoading(!isRefresh);

        setRefreshing(isRefresh);

        try {
          const data =
            await getMissionSettings(
              controller.signal
            );

          if (
            !mountedRef.current ||
            controller.signal.aborted ||
            requestId !==
              requestIdRef.current
          ) {
            return false;
          }

          applySettings(data);

          return true;
        } catch (err) {
          if (
            !mountedRef.current ||
            controller.signal.aborted ||
            requestId !==
              requestIdRef.current
          ) {
            return false;
          }

          setError(
            getApiError(
              err,
              "Failed to load mission configuration."
            )
          );

          return false;
        } finally {
          if (
            requestId ===
            requestIdRef.current
          ) {
            loadingRef.current =
              false;

            if (
              mountedRef.current
            ) {
              setLoading(false);

              setRefreshing(false);
            }
          }
        }
      },
      [applySettings]
    );

  // ======================================
  // INITIAL LOAD
  // ======================================

  useEffect(() => {
    mountedRef.current = true;

    void loadSettings();

    return () => {
      mountedRef.current =
        false;

      requestIdRef.current++;

      loadControllerRef.current
        ?.abort();

      loadingRef.current =
        false;
    };
  }, [loadSettings]);

  // ======================================
  // ORIGINAL CONFIGURATION
  // ======================================

  const originalConfiguration =
    useMemo(() => {
      if (!settings) {
        return null;
      }

      return extractMissionConfiguration(
        settings
      );
    }, [settings]);

  // ======================================
  // UNSAVED CHANGES
  // ======================================

  const isDirty =
    useMemo(() => {
      if (
        !configuration ||
        !originalConfiguration
      ) {
        return false;
      }

      return hasMissionConfigurationChanged(
        originalConfiguration,
        configuration
      );
    }, [
      configuration,
      originalConfiguration,
    ]);

  // ======================================
  // CLIENT VALIDATION
  // ======================================

  const validation =
    useMemo(() => {
      if (!configuration) {
        return {
          isValid: false,

          errors: {},
        };
      }

      return validateMissionConfiguration(
        configuration
      );
    }, [configuration]);

  // ======================================
  // COMBINED VALIDATION ERRORS
  // ======================================

  const errors =
    useMemo(
      () => ({
        ...serverErrors,

        ...validation.errors,
      }),
      [
        serverErrors,
        validation.errors,
      ]
    );

  // ======================================
  // LIVE MISSION PREVIEW
  // ======================================

  const preview =
    useMemo(() => {
      if (!configuration) {
        return null;
      }

      return calculateMissionPreview(
        configuration
      );
    }, [configuration]);

  // ======================================
  // CAN SAVE
  // ======================================

  const canSave =
    Boolean(
      configuration &&
      settings &&
      isDirty &&
      validation.isValid &&
      !loading &&
      !saving &&
      !refreshing &&
      !hasConflict
    );

  // ======================================
  // CLEAR FORM MESSAGES
  // ======================================

  const clearMessages =
    useCallback(() => {
      setError(null);

      setSuccessMessage(null);

      setServerErrors({});
    }, []);

  // ======================================
  // UPDATE CONFIGURATION
  // ======================================

  const updateConfiguration =
    useCallback(
      (
        updater: (
          current: MissionConfiguration
        ) => MissionConfiguration
      ) => {
        if (
          savingRef.current ||
          loadingRef.current
        ) {
          return;
        }

        clearMessages();

        setConfiguration(
          (current) => {
            if (!current) {
              return current;
            }

            return updater(current);
          }
        );
      },
      [clearMessages]
    );

  // ======================================
  // UPDATE GENERAL SETTINGS
  // ======================================

  const updateGeneral =
    useCallback(
      (
        updates: Partial<
          MissionGeneralSettings
        >
      ) => {
        updateConfiguration(
          (current) => ({
            ...current,

            general: {
              ...current.general,

              ...updates,

              totalDays:
                current.general.totalDays,
            },
          })
        );
      },
      [updateConfiguration]
    );

  // ======================================
  // UPDATE STUDY SETTINGS
  // ======================================

  const updateStudy =
    useCallback(
      (
        updates: Partial<
          MissionStudySettings
        >
      ) => {
        updateConfiguration(
          (current) => ({
            ...current,

            study: {
              ...current.study,

              ...updates,
            },
          })
        );
      },
      [updateConfiguration]
    );

  // ======================================
  // UPDATE EXAM SETTINGS
  // ======================================

  const updateExam =
    useCallback(
      (
        updates: Partial<
          MissionExamSettings
        >
      ) => {
        updateConfiguration(
          (current) => ({
            ...current,

            exam: {
              ...current.exam,

              ...updates,

              examTypes:
                updates.examTypes
                  ? [
                      ...updates.examTypes,
                    ]
                  : [
                      ...current.exam.examTypes,
                    ],
            },
          })
        );
      },
      [updateConfiguration]
    );

  // ======================================
  // TOGGLE EXAM TYPE
  // ======================================

  const toggleExamType =
    useCallback(
      (
        examType: MissionExamType
      ) => {
        updateConfiguration(
          (current) => {
            const exists =
              current.exam.examTypes.includes(
                examType
              );

            const examTypes =
              exists
                ? current.exam.examTypes.filter(
                    (item) =>
                      item !== examType
                  )
                : [
                    ...current.exam.examTypes,

                    examType,
                  ];

            return {
              ...current,

              exam: {
                ...current.exam,

                examTypes,
              },
            };
          }
        );
      },
      [updateConfiguration]
    );

  // ======================================
  // UPDATE INDIVIDUAL PHASE
  // ======================================

  const updatePhase =
    useCallback(
      (
        phaseId: number,

        updates: Partial<
          Omit<MissionPhase, "id">
        >
      ) => {
        updateConfiguration(
          (current) => ({
            ...current,

            phases:
              current.phases.map(
                (phase) =>
                  phase.id === phaseId
                    ? {
                        ...phase,

                        ...updates,

                        id: phase.id,
                      }
                    : phase
              ),
          })
        );
      },
      [updateConfiguration]
    );

  // ======================================
  // UPDATE PHASE BOUNDARY
  // ======================================

  const updatePhaseBoundary =
    useCallback(
      (
        phaseId: number,

        endDay: number
      ) => {
        updateConfiguration(
          (current) => {
            const index =
              current.phases.findIndex(
                (phase) =>
                  phase.id === phaseId
              );

            if (
              index < 0 ||

              index >=
                current.phases.length - 1
            ) {
              return current;
            }

            const phase =
              current.phases[index];

            const nextPhase =
              current.phases[index + 1];

            if (
              !Number.isInteger(
                endDay
              ) ||

              endDay <
                phase.startDay ||

              endDay >=
                nextPhase.endDay
            ) {
              return current;
            }

            return {
              ...current,

              phases:
                current.phases.map(
                  (item, itemIndex) => {
                    if (
                      itemIndex === index
                    ) {
                      return {
                        ...item,

                        endDay,
                      };
                    }

                    if (
                      itemIndex === index + 1
                    ) {
                      return {
                        ...item,

                        startDay:
                          endDay + 1,
                      };
                    }

                    return item;
                  }
                ),
            };
          }
        );
      },
      [updateConfiguration]
    );

  // ======================================
  // RESET UNSAVED CHANGES
  // ======================================

  const resetChanges =
    useCallback(() => {
      if (
        !originalConfiguration ||
        savingRef.current ||
        loadingRef.current
      ) {
        return;
      }

      setConfiguration(
        cloneMissionConfiguration(
          originalConfiguration
        )
      );

      clearMessages();
    }, [
      originalConfiguration,
      clearMessages,
    ]);

  // ======================================
  // REFRESH CONFIGURATION
  // ======================================

  const refreshSettings =
    useCallback(
      async (
        discardChanges = false
      ): Promise<boolean> => {
        if (
          savingRef.current
        ) {
          return false;
        }

        if (
          isDirty &&
          !discardChanges
        ) {
          setError(
            "You have unsaved changes. Confirm before reloading settings."
          );

          return false;
        }

        return loadSettings(
          Boolean(settings)
        );
      },
      [
        isDirty,
        settings,
        loadSettings,
      ]
    );

  // ======================================
  // SAVE CONFIGURATION
  // ======================================

  const saveSettings =
    useCallback(
      async (): Promise<boolean> => {
        if (
          !configuration ||
          !settings ||
          !canSave ||
          savingRef.current ||
          loadingRef.current
        ) {
          return false;
        }

        const normalized =
          normalizeMissionConfiguration(
            configuration
          );

        const result =
          validateMissionConfiguration(
            normalized
          );

        if (!result.isValid) {
          setServerErrors(
            result.errors
          );

          setError(
            "Correct the validation errors before saving."
          );

          return false;
        }

        savingRef.current = true;

        setSaving(true);

        clearMessages();

        try {
          const data =
            await updateMissionSettings({
              expectedVersion:
                settings.version,

              configuration:
                normalized,
            });

          if (
            !mountedRef.current
          ) {
            return false;
          }

          applySettings(data);

          setSuccessMessage(
            "Mission configuration updated successfully."
          );

          return true;
        } catch (err) {
          if (
            !mountedRef.current
          ) {
            return false;
          }

          if (
            isAxiosError<MissionApiError>(
              err
            )
          ) {
            const response =
              err.response;

            if (
              response?.status === 409
            ) {
              setHasConflict(true);

              setError(
                "Mission settings have changed or cannot be updated with this version. Reload the latest settings before saving again."
              );

              return false;
            }

            const fieldErrors =
              response?.data?.errors;

            if (
              Array.isArray(
                fieldErrors
              )
            ) {
              const mappedErrors:
                MissionValidationErrors =
                  {};

              fieldErrors.forEach(
                (item) => {
                  const field =
                    item.field.replace(
                      /^configuration\./,
                      ""
                    );

                  mappedErrors[field] =
                    item.message;
                }
              );

              setServerErrors(
                mappedErrors
              );
            }

            // A timeout or server error
            // may occur after a successful
            // database update.

            if (
              !response ||
              response.status >= 500
            ) {
              setHasConflict(true);

              setError(
                "Unable to confirm whether the settings were saved. Reload the latest configuration before retrying."
              );

              return false;
            }
          }

          setError(
            getApiError(
              err,
              "Failed to save mission configuration."
            )
          );

          return false;
        } finally {
          savingRef.current =
            false;

          if (
            mountedRef.current
          ) {
            setSaving(false);
          }
        }
      },
      [
        configuration,
        settings,
        canSave,
        clearMessages,
        applySettings,
      ]
    );

  // ======================================
  // BROWSER UNSAVED CHANGES PROTECTION
  // ======================================

  useEffect(() => {
    if (
      !isDirty &&
      !saving
    ) {
      return;
    }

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

  // ======================================
  // RETURN HOOK VALUES
  // ======================================

  return {
    settings,

    configuration,

    originalConfiguration,

    preview,

    loading,

    saving,

    refreshing,

    error,

    errors,

    successMessage,

    hasConflict,

    isDirty,

    isValid:
      validation.isValid,

    canSave,

    updateGeneral,

    updateStudy,

    updateExam,

    toggleExamType,

    updatePhase,

    updatePhaseBoundary,

    resetChanges,

    refreshSettings,

    saveSettings,

    clearMessages,
  };
}
