import {
  ClipboardCheck,
  Check,
  Info,
} from "lucide-react";

import {
  REVIEW_CHECKLIST,
} from "../../types/verification";

interface ReviewChecklistProps {
  checkedItems: string[];
  percentage: number;
  disabled?: boolean;
  onToggle: (id: string) => void;
}

export default function ReviewChecklist({
  checkedItems,
  percentage,
  disabled = false,
  onToggle,
}: ReviewChecklistProps) {
  return (
    <section className="review-panel">

      <div className="flex items-start justify-between gap-3">

        <div>

          <div className="flex items-center gap-2">

            <ClipboardCheck
              size={19}
              className="text-khaki"
            />

            <h2 className="font-heading text-xl font-bold">

              Verification Checklist

            </h2>

          </div>

          <p className="text-xs text-muted mt-2">

            Manual content quality review

          </p>

        </div>

        <span className="font-heading text-2xl font-bold text-khaki">

          {percentage}%

        </span>

      </div>

      <div
        className="studio-progress-track"
        role="progressbar"
        aria-label="Verification checklist progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >

        <div
          className="studio-progress-fill"
          style={{
            width: `${percentage}%`,
          }}
        />

      </div>

      <div className="space-y-3">

        {REVIEW_CHECKLIST.map((item) => {
          const checked =
            checkedItems.includes(item.id);

          return (
            <label
              key={item.id}
              className={`
                review-checklist-item
                ${
                  checked
                    ? "review-checklist-checked"
                    : ""
                }
                ${
                  disabled
                    ? "opacity-60 cursor-not-allowed"
                    : ""
                }
              `}
            >

              <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={() =>
                  onToggle(item.id)
                }
                className="sr-only"
              />

              <span className="review-checkbox">

                {checked && (
                  <Check size={15} />
                )}

              </span>

              <div className="min-w-0 flex-1">

                <p className="text-sm font-medium">

                  {item.title}

                </p>

                <p className="text-xs text-muted mt-1 leading-relaxed">

                  {item.description}

                </p>

              </div>

            </label>
          );
        })}

      </div>

      <div className="flex items-start gap-2 text-[11px] text-muted leading-relaxed">

        <Info
          size={15}
          className="shrink-0 text-khaki"
        />

        <p>

          Checklist selections are temporary.
          Verify only after manually checking
          the actual content and references.

        </p>

      </div>

    </section>
  );
}