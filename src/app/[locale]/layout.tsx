import { Analytics } from "@vercel/analytics/next";
import type { Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { routing } from "@/i18n/routing";
import { getProfile } from "@/lib/content";
import { themeScript } from "@/lib/theme-script";
import { fontVariables } from "../fonts";
import "../globals.css";

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8f9" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1615" },
  ],
};

export default async function SiteLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [t, profile, messages] = await Promise.all([getTranslations("nav"), getProfile(), getMessages()]);
  // Only the texts that interactive components use travel to the browser.
  const { nav, projects, contact, error } = messages;

  return (
    <html lang={locale} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body id="top" className="flex min-h-dvh flex-col">
        <a href="#content" className="sr-only z-10 bg-surface p-3 focus:not-sr-only focus:absolute">
          {t("skip")}
        </a>
        <NextIntlClientProvider messages={{ nav, projects, contact, error }}>
          <SiteHeader name={profile.name[locale]} />
          <main id="content" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <SiteFooter profile={profile} locale={locale} />
        </NextIntlClientProvider>
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
