
import {
  SlidersHorizontal,
  LockKeyhole,
  CheckCircle2,
  Users,
} from "lucide-react";

import {
  LearningSection,
  LearningToggle,
  LearningDivider,
} from "./LearningFormControls";

import type {
  LearningPreferences,
  LearningValidationErrors,
  ReadingFontSize,
} from "../../types/learningSettings";

import {
  READING_FONT_SIZES,
  FONT_SIZE_LABELS,
} from "../../utils/learningSettingsValidation";

interface Props {
  preferences: LearningPreferences;

  errors: LearningValidationErrors;

  disabled?: boolean;

  onChange: (
    changes:
      Partial<LearningPreferences>
  ) => void;
}

const FONT_PREVIEW_CLASSES:
  Record<ReadingFontSize, string> = {
    small: "text-sm",

    medium: "text-base",

    large: "text-lg",

    "extra-large": "text-xl",
  };

type PreferenceToggleKey =
  | "showShortNotes"
  | "showKeyPoints"
  | "showImportantFacts"
  | "showSourceReferences"
  | "continueLearningEnabled";

const preferenceToggles: {
  key: PreferenceToggleKey;

  label: string;

  description: string;
}[] = [
  {
    key: "showShortNotes",

    label: "Show Short Notes",

    description:
      "Display summarized lesson notes.",
  },

  {
    key: "showKeyPoints",

    label: "Show Key Points",

    description:
      "Display important learning takeaways.",
  },

  {
    key: "showImportantFacts",

    label: "Show Important Facts",

    description:
      "Display exam-oriented facts.",
  },

  {
    key: "showSourceReferences",

    label: "Show Source References",

    description:
      "Display lesson reference information.",
  },

  {
    key: "continueLearningEnabled",

    label: "Continue Learning",

    description:
      "Show the continue-learning shortcut.",
  },
];

export default function LearningPreferencesForm({
  preferences,
  errors,
  disabled = false,
  onChange,
}: Props) {
  return (
    <LearningSection
      title="Default Student Preferences"
      description="Configure initial learning preferences for newly initialized student profiles."
      icon={SlidersHorizontal}
    >
      <div>
        <label className="mb-2 block text-sm font-medium text-[#F5F1E7]">
          Learning Language
        </label>

        <div className="flex items-center justify-between rounded-lg border border-[#35402D] bg-[#161B15] px-4 py-3">
          <div>
            <p className="text-sm font-medium text-[#F5F1E7]">
              Malayalam
            </p>

            <p className="mt-1 text-xs text-[#9CA394]">
              മലയാളം
            </p>
          </div>

          <LockKeyhole
            size={16}
            className="text-[#9CA394]"
          />
        </div>

        <p className="mt-2 text-xs text-[#9CA394]">
          Mission Khaki currently supports
          Malayalam learning content.
        </p>

        {errors["defaults.language"] && (
          <p className="mt-2 text-xs text-red-400">
            {errors["defaults.language"]}
          </p>
        )}
      </div>

      <LearningDivider />

      <div>
        <p className="mb-3 text-sm font-medium text-[#F5F1E7]">
          Default Reading Font Size
        </p>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {READING_FONT_SIZES.map(
            (size) => {
              const selected =
                preferences.fontSize ===
                size;

              return (
                <button
                  key={size}
                  type="button"
                  disabled={disabled}
                  aria-pressed={selected}
                  onClick={() =>
                    onChange({
                      fontSize: size,
                    })
                  }
                  className={`
                    relative rounded-lg border
                    px-2 py-4 text-center
                    transition
                    disabled:opacity-50
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#C3B091]
                    ${
                      selected
                        ? "border-[#829B72] bg-[#35402D]/60"
                        : "border-[#35402D] bg-[#161B15]"
                    }
                  `}
                >
                  {selected && (
                    <CheckCircle2
                      size={13}
                      className="absolute right-2 top-2 text-[#829B72]"
                    />
                  )}

                  <span
                    className={`
                      block font-semibold
                      text-[#C3B091]
                      ${FONT_PREVIEW_CLASSES[size]}
                    `}
                  >
                    Aa
                  </span>

                  <span className="mt-2 block text-[11px] text-[#F5F1E7]">
                    {FONT_SIZE_LABELS[size]}
                  </span>
                </button>
              );
            }
          )}
        </div>

        {errors["defaults.fontSize"] && (
          <p className="mt-2 text-xs text-red-400">
            {errors["defaults.fontSize"]}
          </p>
        )}

        <div className="mt-4 rounded-lg border border-[#35402D] bg-[#161B15] p-4">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-[#9CA394]">
            Reading Preview
          </p>

          <h4
            lang="ml"
            className="mb-2 text-sm font-semibold text-[#C3B091]"
            style={{
              fontFamily:
                "'Noto Sans Malayalam', sans-serif",
            }}
          >
            ഇന്ത്യൻ ഭരണഘടന
          </h4>

          <p
            lang="ml"
            className={`
              leading-loose text-[#F5F1E7]
              ${
                FONT_PREVIEW_CLASSES[
                  preferences.fontSize
                ] ?? "text-base"
              }
            `}
            style={{
              fontFamily:
                "'Noto Sans Malayalam', sans-serif",
            }}
          >
            ഇന്ത്യൻ ഭരണഘടന 1949 നവംബർ
            26-ന് ഭരണഘടനാ നിർമ്മാണസഭ
            അംഗീകരിച്ചു. 1950 ജനുവരി
            26-ന് ഭരണഘടന പ്രാബല്യത്തിൽ
            വന്നു.
          </p>
        </div>
      </div>

      <LearningDivider />

      <div>
        <h3 className="mb-4 text-sm font-semibold text-[#F5F1E7]">
          Default Content Visibility
        </h3>

        <div className="space-y-4">
          {preferenceToggles.map(
            (item, index) => (
              <div key={item.key}>
                {index > 0 && (
                  <div className="mb-4 border-t border-[#35402D]" />
                )}

                <LearningToggle
                  label={item.label}
                  description={
                    item.description
                  }
                  checked={
                    preferences[item.key]
                  }
                  disabled={disabled}
                  error={
                    errors[
                      `defaults.${item.key}`
                    ]
                  }
                  onChange={(value) =>
                    onChange({
                      [item.key]: value,
                    })
                  }
                />
              </div>
            )
          )}
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-[#829B72]/20 bg-[#35402D]/30 p-4">
        <Users
          size={18}
          className="mt-0.5 shrink-0 text-[#829B72]"
        />

        <div>
          <p className="text-sm font-medium text-[#C3B091]">
            Multi-Student Defaults
          </p>

          <p className="mt-1 text-xs leading-relaxed text-[#9CA394]">
            These preferences apply when
            a student preference profile
            is initialized. Existing
            student preferences will
            not be overwritten.
          </p>
        </div>
      </div>
    </LearningSection>
  );
}
