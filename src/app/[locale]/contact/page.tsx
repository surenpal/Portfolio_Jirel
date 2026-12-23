import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/contact-form";
import { ExternalLink } from "@/components/external-link";
import { PageTitle } from "@/components/page-title";
import { getProfile } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { pageLocale } from "@/lib/page";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 86400;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const [t, meta, profile] = await Promise.all([
    getTranslations({ locale, namespace: "contact" }),
    getTranslations({ locale, namespace: "meta" }),
    getProfile(),
  ]);
  const name = profile.name[locale];
  return pageMetadata({ locale, path: "/contact", title: t("title"), description: meta("contactDescription", { name }), siteName: name });
}

export default async function ContactPage({ params }: Props) {
  const locale = await pageLocale(params);
  const [t, profile] = await Promise.all([getTranslations("contact"), getProfile()]);
  const showPhone = profile.showPhone && profile.phone !== "";
  return (
    <>
      <PageTitle title={t("title")} lead={t("lead")} />
      <div className="shell grid gap-16 pb-24 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:gap-20">
        <section aria-label={t("title")} className="relative">
          <ContactForm />
        </section>
        <section>
          <h2 className="text-2xl">{t("direct")}</h2>
          <dl className="mt-5 border-b border-line">
            {profile.showEmail && (
              <div className="border-t border-line py-4">
                <dt className="text-sm text-muted">{t("email")}</dt>
                <dd>
                  <a href={`mailto:${profile.email}`} className="link inline-flex min-h-11 items-center break-all">
                    {profile.email}
                  </a>
                </dd>
              </div>
            )}
            {showPhone && (
              <div className="border-t border-line py-4">
                <dt className="text-sm text-muted">{t("phone")}</dt>
                <dd>
                  {profile.phoneIsSample ? (
                    <>
                      <span className="tabular-nums">{profile.phone}</span>
                      <span className="block text-sm text-muted">{t("phoneSample")}</span>
                    </>
                  ) : (
                    <a href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`} className="link inline-flex min-h-11 items-center tabular-nums">
                      {profile.phone}
                    </a>
                  )}
                </dd>
              </div>
            )}
            <div className="border-t border-line py-4">
              <dt className="text-sm text-muted">{t("location")}</dt>
              <dd>{profile.location[locale]}</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-x-7">
            {profile.githubUrl && (
              <ExternalLink href={profile.githubUrl} className="link min-h-11">
                GitHub
              </ExternalLink>
            )}
            {profile.linkedinUrl && (
              <ExternalLink href={profile.linkedinUrl} className="link min-h-11">
                LinkedIn
              </ExternalLink>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
