
import { Shield, Star } from "lucide-react";

import usePlatformSettings from
  "../hooks/usePlatformSettings";

interface BrandLogoProps {
  compact?: boolean;
}

export default function BrandLogo({
  compact = false,
}: BrandLogoProps) {
  const { branding } = usePlatformSettings();

  return (
    <div className="flex items-center gap-3 min-w-0">

      {/* BRAND ICON */}

      <div className="relative shrink-0 flex items-center justify-center w-12 h-12 rounded-xl bg-military border border-khaki/20">

        <Shield
          size={34}
          strokeWidth={1.4}
          className="text-khaki"
        />

        <Star
          size={13}
          fill="currentColor"
          className="absolute text-khaki"
        />

      </div>

      {/* BRAND IDENTITY */}

      {!compact && (
        <div className="min-w-0">

          <h1
            title={branding.applicationName}
            className="font-heading text-2xl font-bold tracking-wide leading-none truncate"
          >
            {branding.applicationName}
          </h1>

          <p className="text-[9px] font-semibold tracking-[0.23em] text-khaki mt-1.5">
            CONTROL ROOM
          </p>

        </div>
      )}

    </div>
  );
}
