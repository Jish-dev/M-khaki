
import {
  useEffect,
  useRef,
} from "react";

import {
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

export type StudentConfirmationType =
  | "activate"
  | "deactivate"
  | "password";

interface Props {
  open: boolean;
  type: StudentConfirmationType;
  studentName: string;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => Promise<boolean>;
}

const configurations = {
  activate: {
    title: "Activate Student Account?",
    description:
      "Restore login access for this student account.",
    button: "Activate Account",
    icon: ShieldCheck,
    destructive: false,
    points: [
      "Student login access restored",
      "Previous sessions remain revoked",
      "Existing learning data preserved",
    ],
  },

  deactivate: {
    title: "Deactivate Student Account?",
    description:
      "The student will no longer be able to sign in until the account is reactivated.",
    button: "Deactivate Account",
    icon: ShieldAlert,
    destructive: true,
    points: [
      "Student login access disabled",
      "Authenticated student sessions revoked",
      "Study progress and bookmarks preserved",
      "Account can be reactivated later",
    ],
  },

  password: {
    title: "Reset Student Password?",
    description:
      "The existing password will be replaced with the new password you entered.",
    button: "Confirm Reset",
    icon: KeyRound,
    destructive: false,
    points: [
      "Administrator verification required",
      "Existing student sessions revoked",
      "Student must use the new password",
      "Administrator session remains active",
    ],
  },
};

export default function StudentConfirmationDialog({
  open,
  type,
  studentName,
  loading,
  onClose,
  onConfirm,
}: Props) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const cancelRef =
    useRef<HTMLButtonElement>(null);

  const config = configurations[type];

  const DialogIcon = config.icon;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    }

    if (!open && dialog.open) {
      dialog.close();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="student-confirmation-title"
      aria-describedby="student-confirmation-description"
      aria-busy={loading}
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) {
          onClose();
        }
      }}
      className="
        fixed inset-0 m-auto
        max-h-[calc(100dvh-2rem)]
        w-[calc(100%-2rem)] max-w-md
        overflow-y-auto rounded-2xl
        border border-military
        bg-panel p-0 text-cream
        shadow-2xl
        backdrop:bg-black/70
        backdrop:backdrop-blur-sm
      "
    >
      <div className="p-6">
        <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${
          config.destructive
            ? "bg-red-500/10 text-red-400"
            : "bg-khaki/10 text-khaki"
        }`}>
          <DialogIcon size={24} />
        </div>

        <h2
          id="student-confirmation-title"
          className="font-heading text-3xl font-semibold text-cream"
        >
          {config.title}
        </h2>

        <p
          id="student-confirmation-description"
          className="mt-2 text-sm leading-relaxed text-muted"
        >
          {config.description}
        </p>

        <div className="my-5 rounded-lg border border-military bg-black/10 p-3">
          <p className="text-xs text-muted">
            Student account
          </p>

          <p className="mt-1 break-words text-sm font-semibold text-cream">
            {studentName}
          </p>
        </div>

        <div className="space-y-3">
          {config.points.map((point) => (
            <div
              key={point}
              className="flex items-start gap-2 text-xs text-muted"
            >
              <CheckCircle2
                size={15}
                className="shrink-0 text-khaki"
              />

              {point}
            </div>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/5 pt-5">
          <button
            ref={cancelRef}
            type="button"
            disabled={loading}
            onClick={onClose}
            className="h-11 rounded-lg border border-military px-3 text-xs font-semibold text-cream transition hover:bg-military disabled:opacity-40"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={loading || !open}
            onClick={() => {
              void onConfirm();
            }}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold transition disabled:opacity-50 ${
              config.destructive
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-khaki text-olive hover:brightness-110"
            }`}
          >
            {loading && (
              <LoaderCircle
                size={15}
                className="animate-spin"
              />
            )}

            {loading
              ? "Processing..."
              : config.button}
          </button>
        </div>
      </div>
    </dialog>
  );
}
