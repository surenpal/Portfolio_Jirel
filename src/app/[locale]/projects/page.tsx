import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContactBand } from "@/components/contact-band";
import { PageTitle } from "@/components/page-title";
import { ProjectBrowser } from "@/components/project-browser";
import { getProfile, getProjects, hasCaseStudy } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { pageLocale } from "@/lib/page";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 86400;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const [t, meta, profile] = await Promise.all([
    getTranslations({ locale, namespace: "projects" }),
    getTranslations({ locale, namespace: "meta" }),
    getProfile(),
  ]);
  const name = profile.name[locale];
  return pageMetadata({ locale, path: "/projects", title: t("title"), description: meta("projectsDescription", { name }), siteName: name });
}

export default async function ProjectsPage({ params }: Props) {
  const locale = await pageLocale(params);
  const [t, projects] = await Promise.all([getTranslations("projects"), getProjects()]);
  return (
    <>
      <PageTitle title={t("title")} lead={t("lead")} tone="yellow" />
      <section className="shell py-12 md:py-16">
        <ProjectBrowser
          projects={projects.map((project) => ({
            slug: project.slug,
            year: project.year,
            title: project.title[locale],
            summary: project.summary[locale],
            technologies: project.technologies,
            image: project.images[0] && {
              src: project.images[0].src,
              width: project.images[0].width,
              height: project.images[0].height,
            },
            hasPage: hasCaseStudy(project),
            liveUrl: project.liveUrl,
            repoUrl: project.repoUrl,
          }))}
        />
      </section>
      <ContactBand />
    </>
  );
}
