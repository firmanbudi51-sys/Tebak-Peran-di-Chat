import type { RoleId } from "../gameData";

export function TitleLockup({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 460 120"
      className={className}
      role="img"
      aria-label="Tebak Peran di Chat"
    >
      <g transform="translate(8, 12)">
        <rect
          x="0"
          y="6"
          width="36"
          height="36"
          rx="8"
          fill="#B45309"
          opacity="0.95"
        />
        <path
          d="M18 13 L25 24 L18 35 L11 24 Z"
          fill="#FEF3C7"
          stroke="#78350F"
          strokeWidth="1.2"
        />
        <circle cx="18" cy="24" r="3" fill="#B45309" />
      </g>
      <text
        x="56"
        y="40"
        fill="#F8FAFC"
        fontFamily="Fraunces, Georgia, serif"
        fontWeight="700"
        fontSize="36"
        letterSpacing="-0.5"
      >
        Tebak Peran
      </text>
      <text
        x="56"
        y="76"
        fill="#FCD34D"
        fontFamily="Fraunces, Georgia, serif"
        fontWeight="600"
        fontSize="30"
        letterSpacing="-0.3"
      >
        di Ruang Chat
      </text>
      <line
        x1="56"
        y1="92"
        x2="268"
        y2="92"
        stroke="#FCD34D"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <text
        x="56"
        y="110"
        fill="#E2E8F0"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontWeight="500"
        fontSize="13"
        letterSpacing="0.3"
      >
        Paguneman Basa Sunda · Kelas 10 SMA
      </text>
    </svg>
  );
}

export function MysteryEmblem({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#1E293B" />
      <rect
        x="2.5"
        y="2.5"
        width="35"
        height="35"
        rx="8"
        fill="none"
        stroke="#D97706"
        strokeOpacity="0.55"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <text
        x="20"
        y="26"
        textAnchor="middle"
        fill="#FCD34D"
        fontFamily="Fraunces, Georgia, serif"
        fontWeight="700"
        fontSize="20"
      >
        ?
      </text>
    </svg>
  );
}

export function RoleEmblem({
  roleId,
  className = "w-9 h-9",
}: {
  roleId: RoleId;
  className?: string;
}) {
  const palette: Record<RoleId, { bg: string; fg: string; ring: string }> = {
    kepala_sekolah: { bg: "#1E293B", fg: "#FCD34D", ring: "#D97706" },
    guru_mapel: { bg: "#0F766E", fg: "#F0FDFA", ring: "#5EEAD4" },
    pedagang: { bg: "#B45309", fg: "#FEF3C7", ring: "#FCD34D" },
    sahabat: { bg: "#1D4ED8", fg: "#EFF6FF", ring: "#93C5FD" },
    adik_kelas: { bg: "#475569", fg: "#F8FAFC", ring: "#CBD5E1" },
    orang_tua: { bg: "#7C2D12", fg: "#FFEDD5", ring: "#FDBA74" },
    ketua_osis: { bg: "#4338CA", fg: "#EEF2FF", ring: "#A5B4FC" },
    pustakawan: { bg: "#065F46", fg: "#ECFDF5", ring: "#6EE7B7" },
    satpam: { bg: "#334155", fg: "#E2E8F0", ring: "#94A3B8" },
    kakak_kelas: { bg: "#0E7490", fg: "#ECFEFF", ring: "#67E8F9" },
  };

  const style = palette[roleId];

  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" fill={style.bg} />
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="8"
        fill="none"
        stroke={style.ring}
        strokeOpacity="0.35"
        strokeWidth="1.2"
      />
      {roleId === "kepala_sekolah" && (
        <path
          d="M12 26 L14 16 L20 20 L26 16 L28 26 Z M12 28 H28"
          fill="none"
          stroke={style.fg}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {roleId === "guru_mapel" && (
        <path
          d="M11 14 C15 14 18 15.5 20 17 C22 15.5 25 14 29 14 V27 C25 27 22 28 20 29 C18 28 15 27 11 27 Z M20 17 V29"
          fill="none"
          stroke={style.fg}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {roleId === "pedagang" && (
        <path
          d="M11 19 H29 L27 28 H13 Z M15 19 C15 15 25 15 25 19"
          fill="none"
          stroke={style.fg}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {roleId === "sahabat" && (
        <path
          d="M13 21 C13 16 27 16 27 21 C27 25 23 27 20 27 L15 30 V26 C13.5 24.8 13 23 13 21 Z"
          fill="none"
          stroke={style.fg}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {roleId === "adik_kelas" && (
        <path
          d="M20 12 L28 16 L20 20 L12 16 Z M14 19 V25 C14 27 17 28.5 20 28.5 C23 28.5 26 27 26 25 V19"
          fill="none"
          stroke={style.fg}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {roleId === "orang_tua" && (
        <path
          d="M12 20 L20 13 L28 20 M15 18 V28 H25 V18"
          fill="none"
          stroke={style.fg}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {roleId === "ketua_osis" && (
        <path
          d="M20 11 L22.5 16.5 L28.5 17.2 L24 21.3 L25.2 27.3 L20 24.3 L14.8 27.3 L16 21.3 L11.5 17.2 L17.5 16.5 Z"
          fill="none"
          stroke={style.fg}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {roleId === "pustakawan" && (
        <path
          d="M13 13 H19 V27 H13 Z M19 15 H27 V27 H19 Z M15 17 H17 M21 19 H25"
          fill="none"
          stroke={style.fg}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {roleId === "satpam" && (
        <path
          d="M20 12 L27 15 V21 C27 25 23.8 27.8 20 29 C16.2 27.8 13 25 13 21 V15 Z"
          fill="none"
          stroke={style.fg}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {roleId === "kakak_kelas" && (
        <path
          d="M14 27 V14 L26 17 L14 21"
          fill="none"
          stroke={style.fg}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
