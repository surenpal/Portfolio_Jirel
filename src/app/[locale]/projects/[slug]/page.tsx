import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ExternalLink } from "@/components/external-link";
import { ArrowIcon } from "@/components/icons";
import { Link } from "@/i18n/navigation";
import { getProfile, getProjects, hasCaseStudy } from "@/lib/content";
import { paragraphs } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { pageLocale } from "@/lib/page";
import { projectTone, tones } from "@/lib/tone";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 86400;

export async function generateStaticParams() {
  return (await getProjects()).filter(hasCaseStudy).map(({ slug }) => ({ slug }));
}

async function findProject(slug: string) {
  const projects = (await getProjects()).filter(hasCaseStudy);
  const index = projects.findIndex((project) => project.slug === slug);
  const project = projects[index];
  if (!project) notFound();
  return { project, next: projects.length > 1 ? projects[(index + 1) % projects.length] : undefined };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const [{ project }, profile] = await Promise.all([findProject((await params).slug), getProfile()]);
  return pageMetadata({
    locale,
    path: `/projects/${project.slug}`,
    title: project.title[locale],
    description: project.summary[locale],
    siteName: profile.name[locale],
  });
}

export default async function ProjectPage({ params }: Props) {
  const locale = await pageLocale(params);
  const [t, { project, next }] = await Promise.all([getTranslations("projects"), findProject((await params).slug)]);
  const tone = tones[projectTone(project.slug)];
  const [cover, ...gallery] = project.images;
  const sections = [
    { title: t("problem"), text: project.problem[locale] },
    { title: t("approach"), text: project.approach[locale] },
    { title: t("learned"), text: project.learned[locale] },
  ].filter((section) => section.text);

  return (
    <article>
      <header data-hero className={tone}>
        <div className={`shell pt-10 md:pt-16 ${cover ? "pb-36 md:pb-72" : "pb-14 md:pb-20"}`}>
          <h1 className="text-title">{project.title[locale]}</h1>
          <p className="mt-4 max-w-[44rem] text-lg md:text-xl">{project.summary[locale]}</p>
          {(project.liveUrl || project.repoUrl) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {project.liveUrl && (
                <ExternalLink href={project.liveUrl} className="button">
                  {t("live")}
                </ExternalLink>
              )}
              {project.repoUrl && (
                <ExternalLink href={project.repoUrl} className="button button-quiet">
                  {t("code")}
                </ExternalLink>
              )}
            </div>
          )}
        </div>
      </header>

      {cover && (
        <div className="shell -mt-24 md:-mt-60">
          <Image
            src={cover.src}
            width={cover.width}
            height={cover.height}
            alt={cover.alt[locale]}
            preload
            sizes="(min-width: 76rem) 66rem, 90vw"
            className="w-full rounded-2xl bg-surface md:rounded-[2rem]"
          />
        </div>
      )}

      <div className="shell grid gap-12 py-14 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-20 md:py-20">
        <div>
          <dl className="grid content-start gap-6">
            <div>
              <dt className="text-sm text-muted">{t("year")}</dt>
              <dd className="text-2xl font-black tabular-nums">{project.year}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">{t("stack")}</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {project.technologies.map((technology) => (
                  <span key={technology} className="rounded-full bg-surface px-3.5 py-1 font-bold">
                    {technology}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
          {project.codePrivate && !project.repoUrl && <p className="mt-6 text-base text-muted">{t("codePrivate")}</p>}
        </div>

        <div className="grid max-w-[44rem] gap-14">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-section">{section.title}</h2>
              {paragraphs(section.text).map((paragraph) => (
                <p key={paragraph} className="mt-4 md:text-lg">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
          {gallery.map((image) => (
            <Image
              key={image.src}
              src={image.src}
              width={image.width}
              height={image.height}
              alt={image.alt[locale]}
              sizes="(min-width: 48rem) 44rem, 94vw"
              className={`rounded-[2rem] ${image.height > image.width ? "w-full max-w-80 border-8 border-night" : "w-full"}`}
            />
          ))}
        </div>
      </div>

      {next && (
        <nav aria-label={t("next")} className={tones[projectTone(next.slug)]}>
          <Link href={`/projects/${next.slug}`} className="group shell flex flex-col items-start justify-between gap-6 py-14 sm:flex-row sm:items-center md:py-24">
            <span>
              <span className="block font-bold">{t("next")}</span>
              <span className="mt-2 block text-2xl leading-tight font-black sm:text-title">{next.title[locale]}</span>
            </span>
            <span className="grid size-16 shrink-0 place-items-center rounded-full bg-accent text-on-accent transition-transform duration-300 group-hover:translate-x-2 md:size-20 [&_svg]:size-7">
              <ArrowIcon />
            </span>
          </Link>
        </nav>
      )}
    </article>
  );
}
