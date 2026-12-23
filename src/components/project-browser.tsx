"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";
import { projectTone, tones } from "@/lib/tone";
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
            className="min-h-11 cursor-pointer rounded-full bg-surface px-5 text-base font-bold hover:bg-line aria-pressed:bg-accent aria-pressed:text-on-accent"
          >
            {technology || t("all")}
          </button>
        ))}
      </div>
      <p role="status" className="mt-6 text-muted">
        {t("count", { count: visible.length })}
      </p>
      <ul className="mt-6 grid gap-x-8 gap-y-14 md:grid-cols-2 md:gap-y-20">
        {visible.map((project) => (
          <li key={project.slug} className="group relative flex flex-col">
            <Cover project={project} />
            <h2 className="mt-6 text-section">{project.title}</h2>
            <p className="mt-2">{project.summary}</p>
            <p className="mt-2 text-sm text-muted">{project.technologies.join(" / ")}</p>
            <div className="mt-2 flex flex-wrap gap-x-7">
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
          </li>
        ))}
      </ul>
    </>
  );
}

/** The picture on the project's colour. A tall screen stands in the middle, a wide one runs off the edge. */
function Cover({ project }: { project: ProjectListItem }) {
  const { image, title, slug, hasPage } = project;
  const tall = image && image.height > image.width;
  const field = `flex aspect-[4/3] min-h-0 justify-center overflow-clip rounded-[2rem] ${tones[projectTone(slug)]}`;
  const picture = image ? (
    <Image
      src={image.src}
      width={image.width}
      height={image.height}
      alt=""
      sizes="(min-width: 48rem) 42vw, 90vw"
      className={`mt-[9%] transition-transform duration-500 ease-out group-hover:-translate-y-2 ${tall ? "h-auto w-[52%] self-start rounded-2xl" : "ml-[9%] h-full w-[91%] rounded-tl-2xl object-cover object-left-top"}`}
    />
  ) : (
    <span className="self-center px-8 text-center text-title font-black">{title}</span>
  );
  return hasPage ? (
    <Link href={`/projects/${slug}`} tabIndex={-1} aria-hidden className={field}>
      {picture}
    </Link>
  ) : (
    <div aria-hidden className={field}>
      {picture}
    </div>
  );
}
