
import {
  Construction,
  LockKeyhole,
} from "lucide-react";

import {
  useLocation,
} from "react-router-dom";

import {
  settingsItems,
} from "../../config/settingsNavigation";

export default function SettingsPending() {
  const location = useLocation();

  const item = settingsItems.find(
    (entry) =>
      entry.path === location.pathname
  );

  const Icon =
    item?.icon ?? Construction;

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#20271E] px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#C3B091]/15 bg-[#C3B091]/10">
        <Icon
          size={28}
          strokeWidth={1.5}
          className="text-[#C3B091]"
        />
      </div>

      <h2 className="mt-5 font-heading text-3xl font-semibold uppercase tracking-wide text-[#F5F1E7]">
        {item?.label ?? "Settings"}
      </h2>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#9CA394]">
        {item?.description}
      </p>

      <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#C3B091]/10 bg-[#C3B091]/5 px-4 py-2 text-xs text-[#C3B091]">
        <LockKeyhole size={13} />

        Module under development
      </div>
    </div>
  );
}
