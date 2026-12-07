import {
  useRef,
  useState,
} from "react";

import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  Table2,
  Minus,
  Code2,
  Eye,
  Columns2,
  PencilLine,
} from "lucide-react";

import type {
  LucideIcon,
} from "lucide-react";

import MarkdownPreview from
  "./MarkdownPreview";

interface MarkdownEditorProps {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

type EditorMode =
  | "editor"
  | "split"
  | "preview";

interface ToolbarButtonProps {
  icon: LucideIcon;
  title: string;
  disabled: boolean;
  onClick: () => void;
}

function ToolbarButton({
  icon: Icon,
  title,
  disabled,
  onClick,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onMouseDown={(event) =>
        event.preventDefault()
      }
      onClick={onClick}
      className="lesson-toolbar-button"
    >
      <Icon size={17} />
    </button>
  );
}

export default function MarkdownEditor({
  value,
  disabled,
  onChange,
}: MarkdownEditorProps) {
  const textareaRef =
    useRef<HTMLTextAreaElement>(null);

  const [mode, setMode] =
    useState<EditorMode>("split");

  // ========================================
  // INSERT MARKDOWN
  // ========================================

  const insertMarkdown = (
    prefix: string,
    suffix = "",
    placeholder = "Text"
  ) => {
    if (disabled) return;

    const textarea = textareaRef.current;

    if (!textarea) return;

    const start =
      textarea.selectionStart;

    const end =
      textarea.selectionEnd;

    const selected =
      value.slice(start, end);

    const text =
      selected || placeholder;

    const insertion =
      prefix + text + suffix;

    const nextValue =
      value.slice(0, start) +
      insertion +
      value.slice(end);

    onChange(nextValue);

    window.requestAnimationFrame(() => {
      const element =
        textareaRef.current;

      if (!element) return;

      element.focus();

      element.setSelectionRange(
        start + prefix.length,
        start + prefix.length +
          text.length
      );
    });
  };

  const insertTable = () => {
    insertMarkdown(
      "\n\n",
      "\n\n",
      "| വർഷം | സംഭവം |\n" +
      "| --- | --- |\n" +
      "| 1956 | കേരളപ്പിറവി |"
    );
  };

  const insertLink = () => {
    if (disabled) return;

    const url = window.prompt(
      "Enter source URL"
    );

    if (!url) return;

    try {
      const parsed = new URL(url);

      if (
        !["http:", "https:"].includes(
          parsed.protocol
        )
      ) {
        throw new Error("Invalid protocol");
      }

      const safeUrl = parsed.href
        .replace(/\(/g, "%28")
        .replace(/\)/g, "%29");

      insertMarkdown(
        "[",
        `](${safeUrl})`,
        "Source"
      );
    } catch {
      window.alert(
        "Enter a valid HTTP or HTTPS URL."
      );
    }
  };

  const tools = [
    {
      icon: Bold,
      title: "Bold",
      action: () =>
        insertMarkdown(
          "**", "**", "പ്രധാന വിവരം"
        ),
    },
    {
      icon: Italic,
      title: "Italic",
      action: () =>
        insertMarkdown(
          "*", "*", "കുറിപ്പ്"
        ),
    },
    {
      icon: Heading1,
      title: "Heading 1",
      action: () =>
        insertMarkdown(
          "\n# ", "\n", "തലക്കെട്ട്"
        ),
    },
    {
      icon: Heading2,
      title: "Heading 2",
      action: () =>
        insertMarkdown(
          "\n## ", "\n", "ഉപതലക്കെട്ട്"
        ),
    },
    {
      icon: Heading3,
      title: "Heading 3",
      action: () =>
        insertMarkdown(
          "\n### ", "\n", "വിഭാഗം"
        ),
    },
    {
      icon: List,
      title: "Bullet list",
      action: () =>
        insertMarkdown(
          "\n- ", "\n", "പോയിന്റ്"
        ),
    },
    {
      icon: ListOrdered,
      title: "Numbered list",
      action: () =>
        insertMarkdown(
          "\n1. ", "\n", "പോയിന്റ്"
        ),
    },
    {
      icon: Quote,
      title: "Blockquote",
      action: () =>
        insertMarkdown(
          "\n> ", "\n", "ഓർത്തിരിക്കേണ്ട വിവരം"
        ),
    },
    {
      icon: Link2,
      title: "Insert link",
      action: insertLink,
    },
    {
      icon: Table2,
      title: "Insert table",
      action: insertTable,
    },
    {
      icon: Minus,
      title: "Horizontal divider",
      action: () =>
        insertMarkdown(
          "\n\n---\n\n", "", ""
        ),
    },
    {
      icon: Code2,
      title: "Inline code",
      action: () =>
        insertMarkdown("`", "`", "Text"),
    },
  ];

  return (
    <section className="admin-panel overflow-hidden min-w-0">

      {/* EDITOR HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-military">

        <div>

          <h2 className="font-heading text-2xl font-bold">
            Lesson Content
          </h2>

          <p className="text-xs text-muted mt-1">
            Write your lesson using Markdown
          </p>

        </div>

        <div className="flex items-center gap-1 p-1 bg-olive rounded-lg border border-military">

          {[
            {
              id: "editor",
              icon: PencilLine,
              label: "Editor",
            },
            {
              id: "split",
              icon: Columns2,
              label: "Split",
            },
            {
              id: "preview",
              icon: Eye,
              label: "Preview",
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={mode === item.id}
              onClick={() =>
                setMode(item.id as EditorMode)
              }
              className={`
                flex items-center gap-2
                px-3 py-2 rounded-md text-xs
                transition-colors
                ${
                  mode === item.id
                    ? "bg-military text-khaki"
                    : "text-muted hover:text-cream"
                }
              `}
            >

              <item.icon size={15} />

              {item.label}

            </button>
          ))}

        </div>

      </div>

      {/* TOOLBAR */}

      {mode !== "preview" && (
        <div className="flex flex-wrap items-center gap-1 p-3 bg-olive/50 border-b border-military">

          {tools.map((tool) => (
            <ToolbarButton
              key={tool.title}
              icon={tool.icon}
              title={tool.title}
              disabled={disabled}
              onClick={tool.action}
            />
          ))}

        </div>
      )}

      {/* EDITOR & PREVIEW */}

      <div
        className={`
          grid min-w-0
          ${
            mode === "split"
              ? "grid-cols-1 xl:grid-cols-2"
              : "grid-cols-1"
          }
        `}
      >

        {mode !== "preview" && (
          <div className="min-w-0">

            <div className="lesson-pane-heading">
              MARKDOWN EDITOR
            </div>

            <textarea
              ref={textareaRef}
              aria-label="Lesson Markdown content"
              value={value}
              disabled={disabled}
              spellCheck={false}
              onChange={(event) =>
                onChange(event.target.value)
              }
              placeholder={
                "# പാഠത്തിന്റെ തലക്കെട്ട്\n\n" +
                "പഠനവിഷയം ഇവിടെ എഴുതുക...\n\n" +
                "## പ്രധാന വിവരങ്ങൾ\n\n" +
                "- പ്രധാന പോയിന്റ്"
              }
              className="lesson-textarea font-malayalam"
            />

          </div>
        )}

        {mode !== "editor" && (
          <div
            className={`
              min-w-0
              ${
                mode === "split"
                  ? "border-t xl:border-t-0 xl:border-l border-military"
                  : ""
              }
            `}
          >

            <div className="lesson-pane-heading flex items-center gap-2">

              <Eye size={14} />

              LIVE PREVIEW

            </div>

            <div className="lesson-preview-pane">

              <MarkdownPreview
                content={value}
              />

            </div>

          </div>
        )}

      </div>

      {/* FOOTER */}

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-military text-[11px] text-muted">

        <span>
          Markdown · Malayalam supported
        </span>

        <span>
          Ctrl + S to save draft
        </span>

      </div>

    </section>
  );
}