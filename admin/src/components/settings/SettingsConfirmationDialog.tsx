
import {
  useEffect,
  useId,
  useRef,
} from "react";

import {
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

interface SettingsConfirmationDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  loading?: boolean;
  destructive?: boolean;
  confirmDisabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function SettingsConfirmationDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  loading = false,
  destructive = false,
  confirmDisabled = false,
  onConfirm,
  onCancel,
}: SettingsConfirmationDialogProps) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const cancelRef =
    useRef<HTMLButtonElement>(null);

  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (!open) {
      if (dialog.open) {
        dialog.close();
      }

      return;
    }

    const previousFocus =
      document.activeElement;

    if (!dialog.open) {
      dialog.showModal();
    }

    cancelRef.current?.focus();

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      ) {
        previousFocus.focus();
      }
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) {
          onCancel();
        }
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-[#35402D] bg-[#20271E] p-6 text-[#F5F1E7] shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <AlertCircle
        size={28}
        className={
          destructive
            ? "text-amber-400"
            : "text-[#C3B091]"
        }
      />

      <h2
        id={titleId}
        className="mt-4 text-lg font-semibold"
      >
        {title}
      </h2>

      <p
        id={descriptionId}
        className="mt-2 text-sm leading-relaxed text-[#9CA394]"
      >
        {description}
      </p>

      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          ref={cancelRef}
          type="button"
          disabled={loading}
          onClick={onCancel}
          className="rounded-lg border border-[#35402D] px-4 py-2.5 text-sm transition hover:border-[#C3B091] disabled:opacity-50"
        >
          {cancelLabel}
        </button>

        <button
          type="button"
          disabled={
            loading || confirmDisabled
          }
          onClick={onConfirm}
          className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            destructive
              ? "bg-red-500/15 text-red-300 hover:bg-red-500/25"
              : "bg-[#C3B091] text-[#161B15] hover:bg-[#D4C4AA]"
          }`}
        >
          {loading && (
            <LoaderCircle
              size={16}
              className="animate-spin"
            />
          )}

          {loading
            ? "Please wait..."
            : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
