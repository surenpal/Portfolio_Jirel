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
