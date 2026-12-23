import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { ContactBand } from "@/components/contact-band";
import { ArrowIcon } from "@/components/icons";
import { ProjectFeature } from "@/components/project-feature";
import { SkillList } from "@/components/skill-list";
import { Link } from "@/i18n/navigation";
import { getProfile, getProjects, getTechnologies, hasCaseStudy } from "@/lib/content";
import { siteUrl } from "@/lib/env";
import { paragraphs } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { pageLocale } from "@/lib/page";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 86400;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const [t, profile] = await Promise.all([getTranslations({ locale, namespace: "meta" }), getProfile()]);
  const name = profile.name[locale];
  return pageMetadata({
    locale,
    path: "",
    title: t("home", { name, title: profile.title[locale] }),
    absoluteTitle: true,
    description: t("homeDescription", { name }),
    siteName: name,
  });
}

export default async function HomePage({ params }: Props) {
  const locale = await pageLocale(params);
  const [t, profile, projects, technologies] = await Promise.all([
    getTranslations("home"),
    getProfile(),
    getProjects(),
    getTechnologies(),
  ]);
  const [lead, ...others] = projects.filter((project) => project.featured && hasCaseStudy(project)).slice(0, 3);

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name[locale],
    alternateName: profile.name[locale === "ja" ? "en" : "ja"],
    jobTitle: profile.title[locale],
    url: `${siteUrl}/${locale}`,
    image: `${siteUrl}/images/profile.webp`,
    knowsLanguage: ["ja", "en"],
    sameAs: [profile.githubUrl, profile.linkedinUrl].filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replaceAll("<", "\\u003c") }}
      />

      <section className="shell pt-10 pb-16 md:pt-16 md:pb-24">
        <h1 className="text-hero">
          <span className="headline-line">
            <span>{t("headline1")}</span>
          </span>
          <span className="headline-line">
            <span>{t("headline2")}</span>
          </span>
        </h1>
        <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-16">
          <div className="order-last flex gap-5 md:order-first md:block">
            <Image
              src="/images/profile.webp"
              width={1100}
              height={1467}
              alt={t("portraitAlt")}
              preload
              sizes="(min-width: 48rem) 28vw, 40vw"
              className="aspect-[4/5] w-2/5 rounded-[4px] object-cover object-[50%_80%] md:aspect-[5/4] md:w-full"
            />
            <p className="self-end md:mt-4">
              <span className="block font-bold">{profile.name[locale]}</span>
              <span className="block text-muted">{profile.title[locale]}</span>
              <span className="block text-muted">{profile.location[locale]}</span>
            </p>
          </div>
          <div>
            <p className="max-w-[40rem] text-lg md:text-xl md:leading-[1.9]">{profile.intro[locale]}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/projects" className="button">
                {t("seeProjects")}
                <ArrowIcon />
              </Link>
              <Link href="/contact" className="button button-quiet">
                {t("contact")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {lead && (
        <section className="shell pb-20 md:pb-32">
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-8 border-t border-line pt-8">
            <h2 className="text-section">{t("projectsTitle")}</h2>
            <Link href="/projects" className="link inline-flex min-h-11 items-center">
              {t("allProjects")}
            </Link>
          </div>
          <ProjectFeature project={lead} locale={locale} lead />
          <div className="mt-16 grid gap-x-10 gap-y-14 md:mt-24 md:grid-cols-2">
            {others.map((project) => (
              <ProjectFeature key={project.slug} project={project} locale={locale} />
            ))}
          </div>
        </section>
      )}

      <section className="bg-surface">
        <div className="shell grid gap-8 py-20 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-16 md:py-28">
          <h2 className="text-section break-keep">{t("aboutTitle")}</h2>
          <div className="max-w-[42rem]">
            <p className="text-lg">{paragraphs(profile.bio[locale])[1] ?? profile.bio[locale]}</p>
            <Link href="/about" className="link mt-6 inline-flex min-h-11 items-center gap-2 font-bold">
              {t("aboutLink")}
              <ArrowIcon />
            </Link>
          </div>
        </div>
      </section>

      <section className="shell py-20 md:py-28">
        <h2 className="mb-10 text-section">{t("skillsTitle")}</h2>
        <SkillList technologies={technologies} projects={projects} />
      </section>

      <ContactBand />
    </>
  );
}
