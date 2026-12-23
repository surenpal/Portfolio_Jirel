"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";
import { ExternalLink } from "./external-link";
import { ArrowIcon } from "./icons";

export type ProjectListItem = {
  slug: string;
  year: string;
  title: string;
  summary: string;
  technologies: string[];
  image?: { src: string; width: number; height: number };
  hasPage: boolean;
  liveUrl: string;
  repoUrl: string;
};

const CHANGE = "project-filter";

// The filter lives in the address, so a filtered list can be shared.
function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener(CHANGE, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(CHANGE, callback);
  };
}
const readFilter = () => new URLSearchParams(window.location.search).get("tech") ?? "";

function setFilter(technology: string) {
  const url = new URL(window.location.href);
  if (technology) url.searchParams.set("tech", technology);
  else url.searchParams.delete("tech");
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event(CHANGE));
}

export function ProjectBrowser({ projects }: { projects: ProjectListItem[] }) {
  const t = useTranslations("projects");
  const requested = useSyncExternalStore(subscribe, readFilter, () => "");
  const technologies = [...new Set(projects.flatMap((project) => project.technologies))];
  const selected = technologies.includes(requested) ? requested : "";
  const visible = selected ? projects.filter((project) => project.technologies.includes(selected)) : projects;

  return (
    <>
      <div role="group" aria-label={t("filter")} className="flex flex-wrap gap-2">
        {["", ...technologies].map((technology) => (
          <button
            key={technology || "all"}
            type="button"
            aria-pressed={technology === selected}
            onClick={() => setFilter(technology)}
            className="min-h-11 cursor-pointer rounded-[4px] border border-control px-4 text-sm hover:border-ink aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:font-bold aria-pressed:text-on-accent"
          >
            {technology || t("all")}
          </button>
        ))}
      </div>
      <p role="status" className="mt-5 text-sm text-muted">
        {t("count", { count: visible.length })}
      </p>
      <ul className="mt-5 border-b border-line">
        {visible.map((project) => (
          <li key={project.slug} className="grid gap-x-10 gap-y-5 border-t border-line py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:py-10">
            {project.image ? (
              <Image
                src={project.image.src}
                width={project.image.width}
                height={project.image.height}
                alt=""
                sizes="(min-width: 48rem) 34vw, 94vw"
                className="aspect-[3/2] w-full rounded-[4px] border border-line bg-surface object-cover object-top"
              />
            ) : (
              <div aria-hidden className="hidden md:block" />
            )}
            <div className="flex flex-col">
              <h2 className="text-section">
                {project.hasPage ? (
                  <Link href={`/projects/${project.slug}`} className="hover:text-accent">
                    {project.title}
                  </Link>
                ) : (
                  project.title
                )}
              </h2>
              <p className="mt-3 max-w-[40rem]">{project.summary}</p>
              <p className="mt-3 text-sm text-muted">{project.technologies.join(" / ")}</p>
              <div className="mt-3 flex flex-wrap gap-x-7 md:mt-auto">
                {project.hasPage && (
                  <Link href={`/projects/${project.slug}`} className="link inline-flex min-h-11 items-center gap-2 font-bold">
                    {t("readCase")}
                    <span className="sr-only">: {project.title}</span>
                    <ArrowIcon />
                  </Link>
                )}
                {project.liveUrl && (
                  <ExternalLink href={project.liveUrl} className="link min-h-11">
                    {t("live")}
                    <span className="sr-only">: {project.title}</span>
                  </ExternalLink>
                )}
                {project.repoUrl && (
                  <ExternalLink href={project.repoUrl} className="link min-h-11">
                    {t("code")}
                    <span className="sr-only">: {project.title}</span>
                  </ExternalLink>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
