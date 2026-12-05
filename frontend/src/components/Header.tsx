import { Menu, UserRound } from "lucide-react";
import { useLocation, Link } from "react-router-dom";
import { navigation } from "../config/navigation";

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({
  onMenuClick,
}: HeaderProps) {
  const location = useLocation();

  const pageTitle =
    navigation.find(
      (item) => item.path === location.pathname
    )?.name || "Mission Khaki";

  return (
    <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between border-b border-white/5 bg-olive/95 px-4 backdrop-blur-xl md:px-7">

      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="lg:hidden p-2 text-khaki"
        >
          <Menu size={24} />
        </button>

        <div>
          <h2 className="text-base md:text-lg font-semibold">
            {pageTitle}
          </h2>

          <p className="hidden sm:block text-xs text-muted mt-1">
            Kerala PSC • CPO / APB Preparation
          </p>
        </div>
      </div>

      <Link
        to="/settings"
        aria-label="Profile settings"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-military text-khaki"
      >
        <UserRound size={19} />
      </Link>

    </header>
  );
}