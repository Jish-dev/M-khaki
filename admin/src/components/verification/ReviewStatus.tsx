import {
  ShieldCheck,
  ShieldX,
  Clock3,
  BookOpenCheck,
  FileText,
} from "lucide-react";

import type {
  VerificationStatus,
  LessonStatus,
} from "../../types/lessonStudio";

interface ReviewStatusProps {
  verificationStatus: VerificationStatus;
  status: LessonStatus;
}

export default function ReviewStatus({
  verificationStatus,
  status,
}: ReviewStatusProps) {
  const config = {
    pending: {
      label: "Pending Review",
      icon: Clock3,
      color: "#D4AD70",
    },

    verified: {
      label: "Verified",
      icon: ShieldCheck,
      color: "#91AB78",
    },

    rejected: {
      label: "Rejected",
      icon: ShieldX,
      color: "#F87171",
    },
  };

  const current =
    config[verificationStatus];

  const Icon = current.icon;

  const published =
    status === "published";

  const StatusIcon = published
    ? BookOpenCheck
    : FileText;

  return (
    <div className="review-status-group">

      <span
        className="review-status-badge"
        style={{
          color: current.color,
          backgroundColor:
            `${current.color}12`,
          borderColor:
            `${current.color}30`,
        }}
      >
        <Icon size={13} />

        {current.label}
      </span>

      <span
        className="review-status-badge"
        style={{
          color: published
            ? "#81A5C9"
            : "#C3B091",

          backgroundColor: published
            ? "#81A5C912"
            : "#C3B09112",

          borderColor: published
            ? "#81A5C930"
            : "#C3B09130",
        }}
      >
        <StatusIcon size={13} />

        {published
          ? "Published"
          : "Draft"}
      </span>

    </div>
  );
}