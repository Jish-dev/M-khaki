import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ListChecks,
} from "lucide-react";

import MarkdownPreview from
  "./MarkdownPreview";

interface LessonListEditorProps {
  title: string;
  description: string;
  itemLabel: string;
  placeholder: string;
  items: string[];
  disabled: boolean;
  onChange: (items: string[]) => void;
}

export default function LessonListEditor({
  title,
  description,
  itemLabel,
  placeholder,
  items,
  disabled,
  onChange,
}: LessonListEditorProps) {
  const addItem = () => {
    onChange([...items, ""]);
  };

  const updateItem = (
    index: number,
    value: string
  ) => {
    onChange(
      items.map((item, position) =>
        position === index
          ? value
          : item
      )
    );
  };

  const removeItem = (
    index: number
  ) => {
    if (
      items[index].trim() &&
      !window.confirm(
        `Remove this ${itemLabel.toLowerCase()}?`
      )
    ) {
      return;
    }

    onChange(
      items.filter(
        (_, position) =>
          position !== index
      )
    );
  };

  const moveItem = (
    index: number,
    direction: -1 | 1
  ) => {
    const target = index + direction;

    if (
      target < 0 ||
      target >= items.length
    ) {
      return;
    }

    const updated = [...items];

    [
      updated[index],
      updated[target],
    ] = [
      updated[target],
      updated[index],
    ];

    onChange(updated);
  };

  return (
    <section className="admin-panel p-4 md:p-6 space-y-5">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="font-heading text-3xl font-bold">
            {title}
          </h2>

          <p className="text-xs text-muted mt-2">
            {description}
          </p>

        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={addItem}
          className="admin-primary-button"
        >

          <Plus size={17} />

          Add {itemLabel}

        </button>

      </div>

      {/* EMPTY STATE */}

      {items.length === 0 && (
        <div className="py-16 px-4 text-center border border-dashed border-military rounded-xl">

          <ListChecks
            size={38}
            className="text-khaki mx-auto"
          />

          <h3 className="font-heading text-2xl font-semibold mt-4">
            No items added
          </h3>

          <p className="text-sm text-muted mt-2">
            Add your first {itemLabel.toLowerCase()}.
          </p>

          <button
            type="button"
            disabled={disabled}
            onClick={addItem}
            className="admin-primary-button mt-5"
          >

            <Plus size={16} />

            Add {itemLabel}

          </button>

        </div>
      )}

      {/* LIST */}

      {items.map((item, index) => (
        <div
          key={index}
          className="bg-olive border border-military rounded-xl p-4 space-y-3"
        >

          <div className="flex items-center justify-between gap-3">

            <p className="text-xs uppercase tracking-widest text-khaki font-medium">

              {itemLabel}{" "}

              {String(index + 1).padStart(
                2,
                "0"
              )}

            </p>

            <div className="flex items-center gap-1">

              <button
                type="button"
                disabled={
                  disabled || index === 0
                }
                onClick={() =>
                  moveItem(index, -1)
                }
                aria-label="Move item up"
                className="lesson-toolbar-button"
              >

                <ArrowUp size={16} />

              </button>

              <button
                type="button"
                disabled={
                  disabled ||
                  index === items.length - 1
                }
                onClick={() =>
                  moveItem(index, 1)
                }
                aria-label="Move item down"
                className="lesson-toolbar-button"
              >

                <ArrowDown size={16} />

              </button>

              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  removeItem(index)
                }
                aria-label="Remove item"
                className="lesson-toolbar-button text-red-400"
              >

                <Trash2 size={16} />

              </button>

            </div>

          </div>

          <textarea
            aria-label={`${itemLabel} ${index + 1}`}
            value={item}
            rows={3}
            disabled={disabled}
            onChange={(event) =>
              updateItem(
                index,
                event.target.value
              )
            }
            placeholder={placeholder}
            className="admin-input font-malayalam resize-y"
          />

          {item.trim() && (
            <details className="rounded-lg border border-military bg-panel p-3">

              <summary className="cursor-pointer text-xs text-muted">

                Preview

              </summary>

              <div className="pt-3">

                <MarkdownPreview
                  content={item}
                />

              </div>

            </details>
          )}

        </div>
      ))}

      {/* ADD MORE */}

      {items.length > 0 && (
        <button
          type="button"
          disabled={disabled}
          onClick={addItem}
          className="w-full py-4 rounded-xl border border-dashed border-military text-khaki hover:bg-military/30 flex items-center justify-center gap-2 text-sm"
        >

          <Plus size={17} />

          Add another {itemLabel.toLowerCase()}

        </button>
      )}

    </section>
  );
}