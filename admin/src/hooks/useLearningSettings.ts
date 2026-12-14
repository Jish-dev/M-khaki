
import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";

import {
  isAxiosError,
} from "axios";

import {
  getApiError,
} from "../services/api";

import {
  getLearningSettings,
  updateLearningSettings,
} from "../services/learningSettingsService";

import {
  LEARNING_LIMITS,
  extractLearningConfiguration,
  cloneLearningConfiguration,
  validateLearningConfiguration,
  hasLearningConfigurationChanged,
  calculateLearningPreview,
} from "../utils/learningSettingsValidation";

import type {
  LearningSettingsData,
  LearningConfiguration,
  LessonCompletionSettings,
  ReadingProgressSettings,
  RevisionSettings,
  LearningPreferences,
  LearningValidationErrors,
  LearningApiErrorResponse,
} from "../types/learningSettings";

// ========================================
// LEARNING SETTINGS HOOK
// ========================================

export default function useLearningSettings() {
  // ======================================
  // CONFIGURATION STATE
  // ======================================

  const [
    settings,
    setSettings,
  ] = useState<
    LearningSettingsData | null
  >(null);

  const [
    configuration,
    setConfiguration,
  ] = useState<
    LearningConfiguration | null
  >(null);

  // ======================================
  // REQUEST STATE
  // ======================================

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

  // ======================================
  // FEEDBACK STATE
  // ======================================

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  const [
    successMessage,
    setSuccessMessage,
  ] = useState<string | null>(null);

  const [
    serverErrors,
    setServerErrors,
  ] = useState<
    LearningValidationErrors
  >({});

  const [
    hasConflict,
    setHasConflict,
  ] = useState(false);

  // ======================================
  // REQUEST REFERENCES
  // ======================================

  const mountedRef =
    useRef(false);

  const savingRef =
    useRef(false);

  const loadingRef =
    useRef(true);

  const requestIdRef =
    useRef(0);

  const loadControllerRef =
    useRef<AbortController | null>(
      null
    );

  // ======================================
  // APPLY SERVER CONFIGURATION
  // ======================================

  const applySettings =
    useCallback(
      (
        data: LearningSettingsData
      ) => {
        setSettings(data);

        setConfiguration(
          extractLearningConfiguration(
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

        // Cancel previous load request.

        loadControllerRef.current
          ?.abort();

        const controller =
          new AbortController();

        loadControllerRef.current =
          controller;

        const requestId =
          ++requestIdRef.current;

        loadingRef.current = true;

        setLoading(!isRefresh);

        setRefreshing(isRefresh);

        setError(null);

        setSuccessMessage(null);

        try {
          const data =
            await getLearningSettings(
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
        } catch (requestError) {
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
              requestError,

              "Failed to load learning settings."
            )
          );

          return false;
        } finally {
          if (
            mountedRef.current &&
            requestId ===
              requestIdRef.current
          ) {
            loadingRef.current =
              false;

            setLoading(false);

            setRefreshing(false);

            loadControllerRef.current =
              null;
          }
        }
      },
      [applySettings]
    );

  // ======================================
  // INITIAL SETTINGS LOAD
  // ======================================

  useEffect(() => {
    mountedRef.current = true;

    void loadSettings();

    return () => {
      mountedRef.current = false;

      loadControllerRef.current
        ?.abort();

      requestIdRef.current += 1;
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

      return extractLearningConfiguration(
        settings
      );
    }, [settings]);

  // ======================================
  // UNSAVED CHANGE DETECTION
  // ======================================

  const isDirty =
    useMemo(() => {
      if (
        !configuration ||
        !originalConfiguration
      ) {
        return false;
      }

      return hasLearningConfigurationChanged(
        originalConfiguration,

        configuration
      );
    }, [
      configuration,

      originalConfiguration,
    ]);

  // ======================================
  // CONFIGURATION VALIDATION
  // ======================================

  const validation =
    useMemo(() => {
      if (!configuration) {
        return {
          isValid: false,

          errors: {},
        };
      }

      return validateLearningConfiguration(
        configuration
      );
    }, [configuration]);

  // ======================================
  // MERGE VALIDATION ERRORS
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

  const isValid =
    validation.isValid &&
    Object.keys(serverErrors)
      .length === 0;

  // ======================================
  // CONFIGURATION PREVIEW
  // ======================================

  const preview =
    useMemo(() => {
      if (!configuration) {
        return null;
      }

      return calculateLearningPreview(
        configuration
      );
    }, [configuration]);

  // ======================================
  // SAVE AVAILABILITY
  // ======================================

  const canSave = Boolean(
    settings &&
    configuration &&
    isDirty &&
    isValid &&
    !loading &&
    !saving &&
    !refreshing &&
    !hasConflict
  );

  // ======================================
  // CLEAR FEEDBACK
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
          current: LearningConfiguration
        ) => LearningConfiguration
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
  // UPDATE COMPLETION SETTINGS
  // ======================================

  const updateCompletion =
    useCallback(
      (
        changes:
          Partial<LessonCompletionSettings>
      ) => {
        updateConfiguration(
          (current) => {
            const completion = {
              ...current.completion,

              ...changes,
            };

            // Manual completion does not
            // support mandatory assessment.

            if (
              completion.mode ===
              "manual"
            ) {
              completion.assessmentRequired =
                false;
            }

            return {
              ...current,

              completion,
            };
          }
        );
      },
      [updateConfiguration]
    );

  // ======================================
  // UPDATE READING SETTINGS
  // ======================================

  const updateReading =
    useCallback(
      (
        changes:
          Partial<ReadingProgressSettings>
      ) => {
        updateConfiguration(
          (current) => ({
            ...current,

            reading: {
              ...current.reading,

              ...changes,
            },
          })
        );
      },
      [updateConfiguration]
    );

  // ======================================
  // UPDATE REVISION SETTINGS
  // ======================================

  const updateRevision =
    useCallback(
      (
        changes:
          Partial<RevisionSettings>
      ) => {
        updateConfiguration(
          (current) => ({
            ...current,

            revision: {
              ...current.revision,

              ...changes,

              intervals:
                changes.intervals
                  ? [
                      ...changes.intervals,
                    ]
                  : [
                      ...current.revision
                        .intervals,
                    ],
            },
          })
        );
      },
      [updateConfiguration]
    );

  // ======================================
  // UPDATE STUDENT DEFAULT PREFERENCES
  // ======================================

  const updateDefaults =
    useCallback(
      (
        changes:
          Partial<LearningPreferences>
      ) => {
        updateConfiguration(
          (current) => ({
            ...current,

            defaults: {
              ...current.defaults,

              ...changes,

              language: "ml",
            },
          })
        );
      },
      [updateConfiguration]
    );

  // ======================================
  // UPDATE REVISION INTERVAL
  // ======================================

  const updateRevisionInterval =
    useCallback(
      (
        index: number,

        value: number
      ) => {
        updateConfiguration(
          (current) => {
            const intervals = [
              ...current.revision
                .intervals,
            ];

            if (
              !Number.isInteger(index) ||
              index < 0 ||
              index >= intervals.length
            ) {
              return current;
            }

            intervals[index] = value;

            return {
              ...current,

              revision: {
                ...current.revision,

                intervals,
              },
            };
          }
        );
      },
      [updateConfiguration]
    );

  // ======================================
  // ADD REVISION STAGE
  // ======================================

  const addRevisionInterval =
    useCallback(() => {
      updateConfiguration(
        (current) => {
          const intervals = [
            ...current.revision
              .intervals,
          ];

          if (
            intervals.length >=
            LEARNING_LIMITS
              .maxRevisionStages
          ) {
            return current;
          }

          const lastInterval =
            intervals[
              intervals.length - 1
            ] ?? 0;

          if (
            !Number.isInteger(
              lastInterval
            ) ||
            lastInterval < 0 ||
            lastInterval >=
              LEARNING_LIMITS
                .maxRevisionInterval
          ) {
            return current;
          }

          const nextInterval =
            Math.min(
              lastInterval + 7,

              LEARNING_LIMITS
                .maxRevisionInterval
            );

          intervals.push(
            nextInterval
          );

          return {
            ...current,

            revision: {
              ...current.revision,

              intervals,
            },
          };
        }
      );
    }, [updateConfiguration]);

  // ======================================
  // REMOVE REVISION STAGE
  // ======================================

  const removeRevisionInterval =
    useCallback(
      (index: number) => {
        updateConfiguration(
          (current) => {
            const intervals = [
              ...current.revision
                .intervals,
            ];

            if (
              intervals.length <=
                LEARNING_LIMITS
                  .minRevisionStages ||
              !Number.isInteger(index) ||
              index < 0 ||
              index >= intervals.length
            ) {
              return current;
            }

            intervals.splice(
              index,
              1
            );

            return {
              ...current,

              revision: {
                ...current.revision,

                intervals,
              },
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
        cloneLearningConfiguration(
          originalConfiguration
        )
      );

      clearMessages();

      // A local reset does not resolve
      // a server version conflict.
    }, [
      originalConfiguration,

      clearMessages,
    ]);

  // ======================================
  // REFRESH SERVER CONFIGURATION
  // ======================================

  const refreshSettings =
    useCallback(
      async (
        discardChanges = false
      ): Promise<boolean> => {
        if (
          savingRef.current ||
          loadingRef.current
        ) {
          return false;
        }

        if (
          isDirty &&
          !discardChanges
        ) {
          setError(
            "You have unsaved changes. Confirm before refreshing."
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
          !settings ||
          !configuration ||
          !canSave ||
          savingRef.current ||
          loadingRef.current
        ) {
          return false;
        }

        const payload =
          cloneLearningConfiguration(
            configuration
          );

        const result =
          validateLearningConfiguration(
            payload
          );

        if (!result.isValid) {
          setError(
            "Please correct the validation errors."
          );

          return false;
        }

        savingRef.current = true;

        setSaving(true);

        setError(null);

        setSuccessMessage(null);

        setServerErrors({});

        try {
          const data =
            await updateLearningSettings(
              {
                expectedVersion:
                  settings.version,

                configuration:
                  payload,
              }
            );

          if (!mountedRef.current) {
            return false;
          }

          applySettings(data);

          setSuccessMessage(
            "Learning configuration updated successfully."
          );

          return true;
        } catch (requestError) {
          if (!mountedRef.current) {
            return false;
          }

          // ==============================
          // AXIOS ERROR HANDLING
          // ==============================

          if (
            isAxiosError<
              LearningApiErrorResponse
            >(requestError)
          ) {
            const status =
              requestError.response
                ?.status;

            const responseData =
              requestError.response
                ?.data;

            // ============================
            // VERSION CONFLICT
            // ============================

            if (status === 409) {
              setHasConflict(true);

              setError(
                responseData?.message ||
                  "Configuration has changed. Refresh before saving again."
              );

              return false;
            }

            // ============================
            // SERVER VALIDATION ERRORS
            // ============================

            if (
              Array.isArray(
                responseData?.errors
              )
            ) {
              const mappedErrors:
                LearningValidationErrors =
                  {};

              for (
                const issue of
                  responseData.errors
              ) {
                if (
                  typeof issue?.field !==
                    "string" ||
                  typeof issue?.message !==
                    "string"
                ) {
                  continue;
                }

                const field =
                  issue.field.replace(
                    /^configuration\./,

                    ""
                  );

                mappedErrors[
                  field || "configuration"
                ] =
                  issue.message;
              }

              setServerErrors(
                mappedErrors
              );
            }

            // ============================
            // UNCERTAIN SAVE OUTCOME
            // ============================

            if (
              !requestError.response ||
              (
                typeof status ===
                  "number" &&
                status >= 500
              )
            ) {
              setHasConflict(true);

              setError(
                "The save result could not be confirmed. Refresh the configuration before trying again."
              );

              return false;
            }
          }

          setError(
            getApiError(
              requestError,

              "Failed to save learning settings."
            )
          );

          return false;
        } finally {
          savingRef.current = false;

          if (mountedRef.current) {
            setSaving(false);
          }
        }
      },
      [
        settings,

        configuration,

        canSave,

        applySettings,
      ]
    );

  // ======================================
  // UNSAVED CHANGES PROTECTION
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
  }, [
    isDirty,

    saving,
  ]);

  // ======================================
  // HOOK RETURN
  // ======================================

  return {
    // Configuration

    settings,

    configuration,

    originalConfiguration,

    preview,

    // Request state

    loading,

    saving,

    refreshing,

    // Feedback

    error,

    successMessage,

    errors,

    serverErrors,

    hasConflict,

    // Validation

    isDirty,

    isValid,

    canSave,

    // Configuration updates

    updateCompletion,

    updateReading,

    updateRevision,

    updateDefaults,

    // Revision stages

    updateRevisionInterval,

    addRevisionInterval,

    removeRevisionInterval,

    // Actions

    clearMessages,

    resetChanges,

    refreshSettings,

    saveSettings,
  };
}
