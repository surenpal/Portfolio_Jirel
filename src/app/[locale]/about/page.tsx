import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { ContactBand } from "@/components/contact-band";
import { DownloadIcon } from "@/components/icons";
import { SkillList } from "@/components/skill-list";
import { type CareerEntry, careerKinds } from "@/content/types";
import { getCareer, getProfile, getProjects, getTechnologies } from "@/lib/content";
import { formatMonth, paragraphs } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { pageLocale } from "@/lib/page";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 86400;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const [t, meta, profile] = await Promise.all([
    getTranslations({ locale, namespace: "about" }),
    getTranslations({ locale, namespace: "meta" }),
    getProfile(),
  ]);
  const name = profile.name[locale];
  return pageMetadata({ locale, path: "/about", title: t("title"), description: meta("aboutDescription", { name }), siteName: name });
}

export default async function AboutPage({ params }: Props) {
  const locale = await pageLocale(params);
  const [t, home, profile, career, technologies, projects] = await Promise.all([
    getTranslations("about"),
    getTranslations("home"),
    getProfile(),
    getCareer(),
    getTechnologies(),
    getProjects(),
  ]);

  const period = (entry: CareerEntry) => {
    const start = formatMonth(entry.start, locale);
    const end = entry.current ? t("present") : formatMonth(entry.end, locale);
    return end ? `${start} – ${end}` : start;
  };

  return (
    <>
      <section data-hero className="tone-pink">
        <div className="shell grid gap-10 pt-10 pb-16 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:gap-16 md:pt-14 md:pb-24">
          <div>
            <h1 className="text-title">{t("title")}</h1>
            <p className="mt-6 text-xl font-bold">{profile.name[locale]}</p>
            <p className="text-muted">
              {profile.title[locale]}
              {locale === "ja" ? "、" : ", "}
              {profile.location[locale]}
            </p>
            {paragraphs(profile.bio[locale]).map((paragraph) => (
              <p key={paragraph} className="mt-6 md:text-lg">
                {paragraph}
              </p>
            ))}
            {profile.showResume && (
              <a href="/resume.pdf" download="職務経歴書_ジレルスレンドラ.pdf" className="button mt-8">
                {t("resume")}
                <DownloadIcon />
              </a>
            )}
          </div>
          <Image
            src="/images/profile.webp"
            width={1100}
            height={1467}
            alt={home("portraitAlt")}
            preload
            sizes="(min-width: 48rem) 32vw, 90vw"
            className="order-first aspect-square w-full rounded-[2rem] object-cover object-[50%_62%] md:order-last md:aspect-[3/4] md:object-bottom"
          />
        </div>
      </section>

      <section className="shell py-20 md:py-28">
        <h2 className="mb-10 text-title md:mb-14">{t("career")}</h2>
        {careerKinds.map((kind) => {
          const entries = career.filter((entry) => entry.kind === kind);
          if (entries.length === 0) return null;
          return (
            <section key={kind} className="mb-14 grid gap-x-16 gap-y-6 last:mb-0 md:grid-cols-[12rem_minmax(0,1fr)]">
              <h3 className="text-section">{t(kind)}</h3>
              {/* A line with one stop for each entry. A filled stop is where Surendra is now. */}
              <ol>
                {entries.map((entry) => (
                  <li key={`${entry.start}${entry.title.en}`} className="group relative pb-10 pl-10 last:pb-0">
                    <span aria-hidden className="absolute top-3 bottom-0 left-[0.5625rem] w-1.5 translate-y-1 bg-accent group-last:hidden" />
                    <span aria-hidden className={`absolute top-1.5 left-0 size-6 rounded-full border-6 border-accent ${entry.current ? "bg-accent" : "bg-bg"}`} />
                    {entry.start && <p className="font-bold text-accent tabular-nums">{period(entry)}</p>}
                    <p className="text-lg font-bold sm:text-xl">{entry.title[locale]}</p>
                    {entry.description[locale] && <p className="mt-1.5 max-w-[42rem] text-muted">{entry.description[locale]}</p>}
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </section>

      <section className="shell pb-20 md:pb-28">
        <h2 className="mb-8 text-title md:mb-12">{t("skills")}</h2>
        <SkillList technologies={technologies} projects={projects} />
      </section>
      <ContactBand />
    </>
  );
}
