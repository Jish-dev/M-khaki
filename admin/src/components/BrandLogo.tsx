import { Shield, Star } from "lucide-react";

interface BrandLogoProps {
  compact?: boolean;
}

export default function BrandLogo({
  compact = false,
}: BrandLogoProps) {
  return (
    <div className="flex items-center gap-3">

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

      {!compact && (
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-wide leading-none">
            MISSION KHAKI
          </h1>

          <p className="text-[9px] font-semibold tracking-[0.23em] text-khaki mt-1.5">
            CONTROL ROOM
          </p>
        </div>
      )}

    </div>
  );
}