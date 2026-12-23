"use client";

import { ThemeIcon } from "./icons";

export function ThemeToggle({ label }: { label: string }) {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
  }
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-ink hover:text-bg">
      <ThemeIcon />
    </button>
  );
}
