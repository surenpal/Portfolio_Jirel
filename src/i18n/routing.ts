import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ja", "en"],
  defaultLocale: "ja",
  localePrefix: "always",
  // The first visit is always Japanese, whatever the browser prefers.
  // src/proxy.ts sends returning visitors to the language they chose.
  localeDetection: false,
  localeCookie: false,
});

export type Locale = (typeof routing.locales)[number];

/** Remembers the language a visitor chose with the switcher. */
export const LOCALE_COOKIE = "locale";
