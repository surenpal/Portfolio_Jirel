import type { SVGProps } from "react";

const base: SVGProps<SVGSVGElement> = {
  width: 20,
  height: 20,
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export const ArrowIcon = () => (
  <svg {...base} width={18} height={18}>
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

export const ExternalIcon = () => (
  <svg {...base} width={16} height={16}>
    <path d="M7 4h9v9M16 4 5 15" />
  </svg>
);

export const DownloadIcon = () => (
  <svg {...base} width={18} height={18}>
    <path d="M10 3v10M5.5 8.5 10 13l4.5-4.5M4 17h12" />
  </svg>
);

export const ThemeIcon = () => (
  <svg {...base}>
    <circle cx="10" cy="10" r="7" />
    <path d="M10 3a7 7 0 0 1 0 14z" fill="currentColor" />
  </svg>
);

export const MenuIcon = ({ open }: { open: boolean }) => (
  <svg {...base} width={24} height={24} viewBox="0 0 24 24">
    <path d={open ? "M5 5l14 14M19 5 5 19" : "M3 8h18M3 16h18"} />
  </svg>
);

export const PauseIcon = () => (
  <svg {...base} strokeWidth={2.4}>
    <path d="M7 5v10M13 5v10" />
  </svg>
);

export const PlayIcon = () => (
  <svg {...base}>
    <path d="M6.500 4.500v11l9-5.500z" fill="currentColor" />
  </svg>
);

const cloud = "M14 38a9 9 0 0 1 0-18 13 13 0 0 1 25-2 10 10 0 0 1 0 20z";

/** Small weather pictures in the site's own colours. */
export const WeatherIcon = ({ sky, size }: { sky: "sunny" | "cloudy" | "rainy"; size: number }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" aria-hidden className="shrink-0">
    {sky === "sunny" && (
      <>
        <circle cx="27" cy="27" r="11" fill="#ffd02f" />
        <path d="M27 6v5M27 43v5M6 27h5M43 27h5M12.200 12.200l3.500 3.500M38.300 38.300l3.500 3.500M41.800 12.200l-3.500 3.500M15.700 38.300l-3.500 3.500" stroke="#ffd02f" strokeWidth="4" strokeLinecap="round" />
      </>
    )}
    {sky === "cloudy" && (
      <>
        <circle cx="37" cy="17" r="9" fill="#ffd02f" />
        <path d={cloud} fill="#fff" stroke="#10122e" strokeWidth="2.500" transform="translate(0 6)" />
      </>
    )}
    {sky === "rainy" && (
      <>
        <path d="M17 41l-2.500 7M27 41l-2.500 7M37 41l-2.500 7" stroke="#2b37e3" strokeWidth="4" strokeLinecap="round" />
        <path d={cloud} fill="#10122e" transform="translate(0 -4)" />
      </>
    )}
  </svg>
);
