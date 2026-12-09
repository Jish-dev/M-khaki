
type AvatarSize =
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl";

interface AdminAvatarProps {
  size?: AvatarSize;
  className?: string;
  showBorder?: boolean;
}

const avatarSizes: Record<AvatarSize, string> = {
  xs: "h-7 w-7",
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-14 w-14",
  xl: "h-20 w-20",
  "2xl": "h-28 w-28",
};

export default function AdminAvatar({
  size = "md",
  className = "",
  showBorder = true,
}: AdminAvatarProps) {
  return (
    <div
      className={`
        relative
        inline-flex
        shrink-0
        items-center
        justify-center
        overflow-hidden
        rounded-full
        bg-[#35402D]
        ${avatarSizes[size]}
        ${
          showBorder
            ? "ring-2 ring-[#C3B091]/40"
            : ""
        }
        ${className}
      `}
    >
      <svg
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Commander avatar"
        className="h-full w-full select-none"
      >
        {/* BACKGROUND */}

        <circle
          cx="50"
          cy="50"
          r="48"
          fill="#35402D"
        />

        {/* UNIFORM */}

        <path
          d="M16 94 Q16 68 50 65 Q84 68 84 94Z"
          fill="#C3B091"
        />

        {/* NECK */}

        <rect
          x="43"
          y="53"
          width="14"
          height="19"
          rx="5"
          fill="#B88865"
        />

        {/* FACE */}

        <ellipse
          cx="50"
          cy="43"
          rx="20"
          ry="24"
          fill="#D0A17B"
        />

        {/* COMMANDER CAP */}

        <path
          d="M28 32 L31 18 Q50 7 69 18 L72 32Z"
          fill="#263226"
        />

        {/* CAP VISOR */}

        <path
          d="M25 32 Q50 26 75 32 L68 37 H32Z"
          fill="#20271E"
        />

        {/* CAP EMBLEM */}

        <path
          d="M50 17 L55 22 L50 27 L45 22Z"
          fill="#C3B091"
        />

        {/* LEFT EYE */}

        <circle
          cx="42"
          cy="43"
          r="2"
          fill="#252820"
        />

        {/* RIGHT EYE */}

        <circle
          cx="58"
          cy="43"
          r="2"
          fill="#252820"
        />

        {/* SMILE */}

        <path
          d="M44 55 Q50 59 56 55"
          stroke="#855A43"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
        />

        {/* UNIFORM COLLAR */}

        <path
          d="M36 68 L50 80 L64 68"
          stroke="#20271E"
          strokeWidth="2"
          fill="none"
        />
      </svg>
    </div>
  );
}
