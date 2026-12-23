"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_COOKIE, type Locale, routing } from "@/i18n/routing";

const names: Record<Locale, string> = { ja: "日本語", en: "English" };
const YEAR = 60 * 60 * 24 * 365;

const FADE_OUT_MS = 220;

function rememberLanguage(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${YEAR}; samesite=lax`;
}

/** Starts the headline animation and returns how long to wait before changing the page. */
function startHeadlineExit(): number {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !document.querySelector(".headline-line")) return 0;
  document.documentElement.dataset.languageSwitch = "out";
  return FADE_OUT_MS;
}

export function LanguageSwitch() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  // The new page has arrived: let the headline enter, then clean up.
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.languageSwitch !== "out") return;
    root.dataset.languageSwitch = "in";
    const timer = setTimeout(() => delete root.dataset.languageSwitch, 900);
    return () => clearTimeout(timer);
  }, [locale]);

  function choose(next: Locale) {
    rememberLanguage(next);
    setTimeout(() => router.replace(pathname, { locale: next, scroll: false }), startHeadlineExit());
  }

  return (
    <div role="group" aria-label={t("language")} className="flex items-center text-sm">
      {routing.locales.map((item, index) => (
        <span key={item} className="flex items-center">
          {index > 0 && <span aria-hidden className="h-4 w-px bg-control" />}
          <button
            type="button"
            lang={item}
            aria-pressed={item === locale}
            onClick={() => item !== locale && choose(item)}
            className={`min-h-11 px-2.5 ${item === locale ? "font-bold text-ink" : "cursor-pointer text-muted underline-offset-4 hover:text-ink hover:underline"}`}
          >
            {names[item]}
          </button>
        </span>
      ))}
    </div>
  );
}
