import Image from "next/image";
import { useTranslations } from "next-intl";
import type { Project } from "@/content/types";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { ArrowIcon } from "./icons";

/** A large project entry. `lead` is the widest form, for the first project on the home page. */
export function ProjectFeature({ project, locale, lead = false }: { project: Project; locale: Locale; lead?: boolean }) {
  const t = useTranslations("projects");
  const image = project.images[0];
  return (
    <article className="group">
      {image && (
        <Link href={`/projects/${project.slug}`} tabIndex={-1} aria-hidden className="block overflow-hidden rounded-[4px] border border-line bg-surface">
          <Image
            src={image.src}
            width={image.width}
            height={image.height}
            alt=""
            sizes={lead ? "(min-width: 80rem) 77rem, 94vw" : "(min-width: 48rem) 45vw, 94vw"}
            className={`w-full object-cover object-top ${lead ? "aspect-[4/3] md:aspect-[2/1]" : "aspect-[3/2]"}`}
          />
        </Link>
      )}
      <div className={lead ? "mt-6 grid gap-x-10 gap-y-3 md:grid-cols-[1fr_1fr]" : "mt-5 grid gap-3"}>
        <h3 className={lead ? "text-section" : "text-2xl"}>{project.title[locale]}</h3>
        <div>
          <p className="text-muted">{project.summary[locale]}</p>
          <Link href={`/projects/${project.slug}`} className="link mt-2 inline-flex min-h-11 items-center gap-2 font-bold">
            {t("readCase")}
            <span className="sr-only">: {project.title[locale]}</span>
            <ArrowIcon />
          </Link>
        </div>
      </div>
    </article>
  );
}
