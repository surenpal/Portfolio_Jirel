import Image from "next/image";
import { useTranslations } from "next-intl";
import type { Project } from "@/content/types";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { projectTone, tones } from "@/lib/tone";
import { ArrowIcon } from "./icons";

/** A project on its own field of colour. `lead` is the wide form, for the first project on the home page. */
export function ProjectFeature({ project, locale, lead = false }: { project: Project; locale: Locale; lead?: boolean }) {
  const t = useTranslations("projects");
  const image = project.images[0];
  const phone = lead ? project.images.find((item) => item.height > item.width) : undefined;
  return (
    <article className={`group relative flex flex-col overflow-hidden rounded-[2rem] ${tones[projectTone(project.slug)]} ${lead ? "md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]" : ""}`}>
      <div className={`flex flex-col p-7 md:p-10 ${lead ? "md:py-14" : ""}`}>
        <h3 className="text-section">{project.title[locale]}</h3>
        <p className="mt-4 text-muted">{project.summary[locale]}</p>
        <p className="mt-4 text-sm font-bold">{project.technologies.slice(0, 4).join(" / ")}</p>
        {/* The link covers the whole field, so a click anywhere opens the project. */}
        <Link href={`/projects/${project.slug}`} className={`button mt-7 self-start after:absolute after:inset-0 after:z-1 after:rounded-[2rem] ${lead ? "md:mt-auto" : ""}`}>
          {t("readCase")}
          <span className="sr-only">: {project.title[locale]}</span>
          <ArrowIcon />
        </Link>
      </div>
      {image && (
        <div className={`relative mt-auto pl-7 md:pl-10 ${lead ? "md:pt-14 md:pl-0" : ""}`}>
          <div className="transition-transform duration-500 ease-out group-hover:-translate-y-2">
            <Image
              src={image.src}
              width={image.width}
              height={image.height}
              alt=""
              sizes={lead ? "(min-width: 48rem) 45vw, 94vw" : "(min-width: 48rem) 40vw, 94vw"}
              className={`-mb-2 w-full rounded-tl-2xl object-cover ${lead ? "aspect-[4/3] object-left md:aspect-[5/4]" : "aspect-[3/2] object-top"}`}
            />
          </div>
          {phone && (
            <Image
              src={phone.src}
              width={phone.width}
              height={phone.height}
              alt=""
              sizes="(min-width: 48rem) 14rem, 8rem"
              className="absolute right-6 -bottom-16 w-28 rounded-[1.25rem] border-4 border-night transition-transform duration-500 ease-out group-hover:-translate-y-5 md:right-10 md:-bottom-24 md:w-48 md:rounded-[1.75rem] md:border-6"
            />
          )}
        </div>
      )}
    </article>
  );
}
