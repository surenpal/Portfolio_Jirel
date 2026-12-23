import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { type Locale, routing } from "@/i18n/routing";
import { siteUrl } from "./env";

type PageMetadata = {
  locale: Locale;
  /** Path after the language, such as "/about". Empty for the home page. */
  path: string;
  title: string;
  description: string;
  siteName: string;
  /** The home page title already holds the name. */
  absoluteTitle?: boolean;
};

export async function pageMetadata(page: PageMetadata): Promise<Metadata> {
  const { locale, path, description, siteName } = page;
  const t = await getTranslations({ locale, namespace: "meta" });
  const title = page.absoluteTitle ? page.title : `${page.title}${locale === "ja" ? "｜" : " | "}${siteName}`;
  const image = { url: `/images/og-${locale}.png`, width: 1200, height: 630, alt: t("ogAlt") };
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: {
        ...Object.fromEntries(routing.locales.map((item) => [item, `/${item}${path}`])),
        "x-default": `/${routing.defaultLocale}${path}`,
      },
    },
    openGraph: {
      type: "website",
      url: `/${locale}${path}`,
      siteName,
      title,
      description,
      locale: locale === "ja" ? "ja_JP" : "en_US",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
