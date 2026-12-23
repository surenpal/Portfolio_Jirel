import type { Locale } from "@/i18n/routing";

/** Formats "2023" or "2023-06" for the reader's language. */
export function formatMonth(value: string, locale: Locale): string {
  const [year, month] = value.split("-");
  if (!year) return "";
  if (!month) return locale === "ja" ? `${year}年` : year;
  if (locale === "ja") return `${year}年${Number(month)}月`;
  return new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${year}-${month}-01T00:00:00Z`),
  );
}

/** Splits stored text into paragraphs at blank lines. */
export const paragraphs = (text: string): string[] =>
  text
    .split(/\r?\n\s*\r?\n/)
    .map((part) => part.trim())
    .filter(Boolean);
