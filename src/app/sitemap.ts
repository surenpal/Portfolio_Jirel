import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getProjects, hasCaseStudy } from "@/lib/content";
import { siteUrl } from "@/lib/env";

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = (await getProjects()).filter(hasCaseStudy);
  const paths = ["", "/projects", "/about", "/contact", "/privacy", ...projects.map(({ slug }) => `/projects/${slug}`)];
  return paths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: `${siteUrl}/${locale}${path}`,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((item) => [item, `${siteUrl}/${item}${path}`])),
      },
    })),
  );
}
