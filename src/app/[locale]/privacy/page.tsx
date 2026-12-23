import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageTitle } from "@/components/page-title";
import { getProfile } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { pageLocale } from "@/lib/page";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 86400;

const sections = ["collect", "use", "spam", "services", "cookies", "delete"] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const [t, profile] = await Promise.all([getTranslations({ locale, namespace: "privacy" }), getProfile()]);
  return pageMetadata({
    locale,
    path: "/privacy",
    title: t("title"),
    description: t("sections.use.text"),
    siteName: profile.name[locale],
  });
}

export default async function PrivacyPage({ params }: Props) {
  await pageLocale(params);
  const [t, profile] = await Promise.all([getTranslations("privacy"), getProfile()]);
  return (
    <>
      <PageTitle title={t("title")} tone="sky" />
      <div className="shell py-14 md:py-20">
        <div className="grid max-w-[44rem] gap-10">
          {sections.map((section) => (
            <section key={section}>
              <h2 className="text-2xl">{t(`sections.${section}.title`)}</h2>
              <p className="mt-3">
                {section === "delete" ? t("sections.delete.text", { email: profile.email }) : t(`sections.${section}.text`)}
              </p>
            </section>
          ))}
          <p className="text-sm text-muted">{t("updated")}</p>
        </div>
      </div>
    </>
  );
}
