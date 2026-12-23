import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { ContactBand } from "@/components/contact-band";
import { PageTitle } from "@/components/page-title";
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
      <PageTitle title={t("title")} />
      <section className="shell grid gap-10 pb-20 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-16 md:pb-28">
        <Image
          src="/images/profile.webp"
          width={1100}
          height={1467}
          alt={home("portraitAlt")}
          preload
          sizes="(min-width: 48rem) 28vw, 94vw"
          className="aspect-[4/5] w-full rounded-[4px] object-cover object-bottom"
        />
        <div className="max-w-[42rem]">
          <p className="font-bold">{profile.name[locale]}</p>
          <p className="text-muted">
            {profile.title[locale]}
            {locale === "ja" ? "、" : ", "}
            {profile.location[locale]}
          </p>
          {paragraphs(profile.bio[locale]).map((paragraph) => (
            <p key={paragraph} className="mt-6 text-lg">
              {paragraph}
            </p>
          ))}
          {profile.showResume && (
            <a href="/resume.pdf" target="_blank" rel="noopener" className="button button-quiet mt-8">
              {t("resume")}
            </a>
          )}
        </div>
      </section>

      <section className="bg-surface">
        <div className="shell py-20 md:py-28">
          <h2 className="mb-10 text-section">{t("career")}</h2>
          {careerKinds.map((kind) => {
            const entries = career.filter((entry) => entry.kind === kind);
            if (entries.length === 0) return null;
            return (
              <section key={kind} className="mb-12 last:mb-0">
                <h3 className="mb-3 text-xl">{t(kind)}</h3>
                <ol className="border-b border-line">
                  {entries.map((entry) => (
                    <li key={`${entry.start}${entry.title.en}`} className="grid gap-x-8 gap-y-1 border-t border-line py-5 md:grid-cols-[15rem_1fr]">
                      {entry.start && <p className="text-muted tabular-nums">{period(entry)}</p>}
                      <div className={`max-w-[44rem] ${entry.start ? "" : "md:col-span-2"}`}>
                        <p className="font-bold">{entry.title[locale]}</p>
                        {entry.description[locale] && <p className="mt-1">{entry.description[locale]}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      </section>

      <section className="shell py-20 md:py-28">
        <h2 className="mb-10 text-section">{t("skills")}</h2>
        <SkillList technologies={technologies} projects={projects} />
      </section>
      <ContactBand />
    </>
  );
}
