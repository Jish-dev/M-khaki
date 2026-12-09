
import {
  Archive,
  Clock3,
  ShieldCheck,
  ShieldX,
} from "lucide-react";

import type {
  SourceVerificationStatus,
  SourceStatus as LibraryStatus,
} from "../../types/source";

interface Props {
  verificationStatus: SourceVerificationStatus;
  status: LibraryStatus;
}

export default function SourceStatus({
  verificationStatus,
  status,
}: Props) {
  if (status === "archived") {
    return (
      <span className="sl-badge sl-badge-archived">
        <Archive size={13} />
        Archived
      </span>
    );
  }

  if (verificationStatus === "verified") {
    return (
      <span className="sl-badge sl-badge-verified">
        <ShieldCheck size={13} />
        Verified
      </span>
    );
  }

  if (verificationStatus === "rejected") {
    return (
      <span className="sl-badge sl-badge-rejected">
        <ShieldX size={13} />
        Rejected
      </span>
    );
  }

  return (
    <span className="sl-badge sl-badge-pending">
      <Clock3 size={13} />
      Pending Review
    </span>
  );
}
