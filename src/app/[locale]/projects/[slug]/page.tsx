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
  const [cover, ...gallery] = project.images;
  const sections = [
    { title: t("problem"), text: project.problem[locale] },
    { title: t("approach"), text: project.approach[locale] },
    { title: t("learned"), text: project.learned[locale] },
  ].filter((section) => section.text);

  return (
    <article>
      <header className="shell pt-10 pb-10 md:pt-16 md:pb-14">
        <h1 className="text-title">{project.title[locale]}</h1>
        <p className="mt-5 max-w-[44rem] text-lg md:text-xl">{project.summary[locale]}</p>
      </header>

      {cover && (
        <div className="shell">
          <Image
            src={cover.src}
            width={cover.width}
            height={cover.height}
            alt={cover.alt[locale]}
            preload
            sizes="(min-width: 80rem) 77rem, 94vw"
            className="w-full rounded-[4px] border border-line bg-surface"
          />
        </div>
      )}

      <div className="shell grid gap-12 py-14 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-20 md:py-20">
        <dl className="grid content-start gap-5 text-sm">
          <div>
            <dt className="text-muted">{t("year")}</dt>
            <dd className="text-base">{project.year}</dd>
          </div>
          <div>
            <dt className="text-muted">{t("stack")}</dt>
            <dd className="text-base">{project.technologies.join(" / ")}</dd>
          </div>
          {(project.liveUrl || project.repoUrl || project.codePrivate) && (
            <div>
              <dt className="text-muted">{t("links")}</dt>
              <dd className="flex flex-col items-start text-base">
                {project.liveUrl && (
                  <ExternalLink href={project.liveUrl} className="link min-h-11">
                    {t("live")}
                  </ExternalLink>
                )}
                {project.repoUrl && (
                  <ExternalLink href={project.repoUrl} className="link min-h-11">
                    {t("code")}
                  </ExternalLink>
                )}
                {project.codePrivate && !project.repoUrl && <span className="text-muted">{t("codePrivate")}</span>}
              </dd>
            </div>
          )}
        </dl>

        <div className="grid max-w-[44rem] gap-12">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-2xl md:text-3xl">{section.title}</h2>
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
              className={`rounded-[4px] border border-line ${image.height > image.width ? "w-full max-w-80" : "w-full"}`}
            />
          ))}
        </div>
      </div>

      {next && (
        <nav aria-label={t("next")} className="shell pb-20">
          <Link href={`/projects/${next.slug}`} className="group flex items-center justify-between gap-6 border-y border-line py-8 hover:text-accent">
            <span>
              <span className="block text-sm text-muted">{t("next")}</span>
              <span className="mt-1 block font-display text-2xl md:text-3xl">{next.title[locale]}</span>
            </span>
            <ArrowIcon />
          </Link>
        </nav>
      )}
    </article>
  );
}
