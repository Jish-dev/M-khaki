import {
  Construction,
  ArrowLeft,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

interface PendingPageProps {
  title: string;
}

export default function PendingPage({
  title,
}: PendingPageProps) {
  return (
    <div className="min-h-[65vh] flex items-center justify-center">

      <div className="admin-panel p-8 md:p-12 max-w-lg w-full text-center">

        <div className="w-20 h-20 mx-auto rounded-2xl bg-military flex items-center justify-center">

          <Construction
            size={36}
            className="text-khaki"
          />

        </div>

        <p className="text-xs tracking-widest text-khaki mt-6">
          MODULE UNDER DEVELOPMENT
        </p>

        <h1 className="font-heading text-4xl font-bold mt-3">
          {title}
        </h1>

        <p className="text-sm text-muted leading-relaxed mt-4">
          This module will be available in
          the upcoming development phase
          of MISSION KHAKI.
        </p>

        <Link
          to="/"
          className="admin-primary-button mt-8"
        >

          <ArrowLeft size={16} />

          Back to Overview

        </Link>

      </div>

    </div>
  );
}