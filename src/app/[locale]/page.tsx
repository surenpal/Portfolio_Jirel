import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { ContactBand } from "@/components/contact-band";
import { ArrowIcon } from "@/components/icons";
import { ProjectFeature } from "@/components/project-feature";
import { SkillList } from "@/components/skill-list";
import { WordsToScreens } from "@/components/words-to-screens";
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

      <section data-hero className="tone-blue">
        <div className="shell grid gap-x-16 gap-y-12 pt-8 pb-16 lg:min-h-[min(46rem,calc(100dvh-5.5rem))] lg:grid-cols-[1.12fr_1fr] lg:items-center lg:pt-4 lg:pb-20">
          <div>
            <h1 className="text-hero">
              <span className="headline-line">
                <span>{t("headline1")}</span>
              </span>
              <span className="headline-line">
                <span>{t("headline2")}</span>
              </span>
            </h1>
            <p className="mt-6 max-w-[36rem] text-muted md:mt-8 md:text-lg">{profile.intro[locale]}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/projects" className="button">
                {t("seeProjects")}
                <ArrowIcon />
              </Link>
              <Link href="/contact" className="button button-quiet">
                {t("contact")}
              </Link>
            </div>
            <div className="mt-9 flex items-center gap-4">
              <Image
                src="/images/profile.webp"
                width={1100}
                height={1467}
                alt=""
                sizes="9rem"
                className="size-16 scale-100 rounded-full object-cover object-[46%_56%]"
              />
              <p className="leading-snug">
                <span className="block text-lg font-bold">{profile.name[locale]}</span>
                <span className="text-muted">
                  {profile.title[locale]}
                  {locale === "ja" ? "、" : ", "}
                  {profile.location[locale]}
                </span>
              </p>
            </div>
          </div>
          <WordsToScreens titles={Object.fromEntries(projects.filter(hasCaseStudy).map((project) => [project.slug, project.title[locale]]))} />
        </div>
      </section>

      {lead && (
        <section className="shell py-20 md:py-28">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 md:mb-12">
            <h2 className="text-title">{t("projectsTitle")}</h2>
            <Link href="/projects" className="link inline-flex min-h-11 items-center gap-2 font-bold">
              {t("allProjects")}
              <ArrowIcon />
            </Link>
          </div>
          <div className="glide">
            <ProjectFeature project={lead} locale={locale} lead />
          </div>
          <div className="mt-6 grid gap-6 md:mt-8 md:grid-cols-2 md:gap-8">
            {others.map((project) => (
              <div key={project.slug} className="glide grid">
                <ProjectFeature project={project} locale={locale} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="tone-night overflow-clip">
        <div className="shell grid gap-10 py-20 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:items-center md:gap-16 md:py-28">
          <Image
            src="/images/profile.webp"
            width={1100}
            height={1467}
            alt={t("portraitAlt")}
            sizes="(min-width: 48rem) 36vw, 94vw"
            className="glide aspect-square w-full rounded-[2rem] object-cover object-[50%_62%] md:aspect-[4/5]"
          />
          <div>
            <h2 className="text-title break-keep">{t("aboutTitle")}</h2>
            <p className="mt-6 text-muted md:text-lg">{paragraphs(profile.bio[locale])[1] ?? profile.bio[locale]}</p>
            <Link href="/about" className="button mt-8">
              {t("aboutLink")}
              <ArrowIcon />
            </Link>
          </div>
        </div>
      </section>

      <section className="shell py-20 md:py-28">
        <h2 className="mb-8 text-title md:mb-12">{t("skillsTitle")}</h2>
        <SkillList technologies={technologies} projects={projects} />
      </section>

      <ContactBand />
    </>
  );
}
