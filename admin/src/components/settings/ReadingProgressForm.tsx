
import {
  BookOpen,
  Info,
} from "lucide-react";

import {
  LearningSection,
  LearningToggle,
  LearningNumberField,
  LearningDivider,
} from "./LearningFormControls";

import type {
  ReadingProgressSettings,
  LearningValidationErrors,
} from "../../types/learningSettings";

import {
  LEARNING_LIMITS,
} from "../../utils/learningSettingsValidation";

interface Props {
  reading: ReadingProgressSettings;

  errors: LearningValidationErrors;

  disabled?: boolean;

  onChange: (
    changes:
      Partial<ReadingProgressSettings>
  ) => void;
}

export default function ReadingProgressForm({
  reading,
  errors,
  disabled = false,
  onChange,
}: Props) {
  return (
    <LearningSection
      title="Reading Progress"
      description="Manage progress tracking and lesson continuity."
      icon={BookOpen}
    >
      <LearningToggle
        label="Automatic Progress Saving"
        description="Periodically save individual student reading progress."
        checked={reading.autoSaveEnabled}
        disabled={disabled}
        error={
          errors["reading.autoSaveEnabled"]
        }
        onChange={(value) =>
          onChange({
            autoSaveEnabled: value,
          })
        }
      />

      <LearningNumberField
        label="Auto-save Interval"
        value={
          reading.autoSaveIntervalSeconds
        }
        min={
          LEARNING_LIMITS.minAutoSaveInterval
        }
        max={
          LEARNING_LIMITS.maxAutoSaveInterval
        }
        unit="seconds"
        description={
          reading.autoSaveEnabled
            ? "Time between automatic progress updates."
            : "Stored interval; inactive while auto-save is disabled."
        }
        disabled={disabled}
        error={
          errors[
            "reading.autoSaveIntervalSeconds"
          ]
        }
        onChange={(value) =>
          onChange({
            autoSaveIntervalSeconds:
              value,
          })
        }
      />

      <LearningDivider />

      <LearningToggle
        label="Resume Previous Lesson"
        description="Allow students to continue from their saved reading position."
        checked={
          reading.resumeLearningEnabled
        }
        disabled={disabled}
        error={
          errors[
            "reading.resumeLearningEnabled"
          ]
        }
        onChange={(value) =>
          onChange({
            resumeLearningEnabled:
              value,
          })
        }
      />

      <LearningDivider />

      <LearningToggle
        label="Active Reading Time Tracking"
        description="Track time spent actively reading learning content."
        checked={
          reading.readingTimeTrackingEnabled
        }
        disabled={disabled}
        error={
          errors[
            "reading.readingTimeTrackingEnabled"
          ]
        }
        onChange={(value) =>
          onChange({
            readingTimeTrackingEnabled:
              value,
          })
        }
      />

      <LearningNumberField
        label="Idle Detection Timeout"
        value={
          reading.idleTimeoutSeconds
        }
        min={
          LEARNING_LIMITS.minIdleTimeout
        }
        max={
          LEARNING_LIMITS.maxIdleTimeout
        }
        unit="seconds"
        description="Inactivity period before reading time tracking pauses."
        disabled={disabled}
        error={
          errors[
            "reading.idleTimeoutSeconds"
          ]
        }
        onChange={(value) =>
          onChange({
            idleTimeoutSeconds: value,
          })
        }
      />

      <div className="flex items-start gap-2 rounded-lg border border-[#35402D] bg-[#161B15]/60 p-3">
        <Info
          size={16}
          className="mt-0.5 shrink-0 text-[#829B72]"
        />

        <p className="text-xs leading-relaxed text-[#9CA394]">
          Reading progress will be stored
          independently for each
          authenticated student.
        </p>
      </div>
    </LearningSection>
  );
}
