import { useTranslations } from "next-intl";
import { type Project, type Technology, technologyCategories } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "./icons";

export function SkillList({ technologies, projects }: { technologies: Technology[]; projects: Project[] }) {
  const t = useTranslations("skills");
  const used = new Set(projects.flatMap((project) => project.technologies));
  const chip = "inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-bold";
  return (
    <div>
      <dl className="grid gap-4 md:grid-cols-2">
        {technologyCategories.map((category) => {
          const items = technologies.filter((technology) => technology.category === category);
          if (items.length === 0) return null;
          return (
            <div key={category} className="rounded-[1.75rem] bg-surface p-6 md:p-8">
              <dt className="text-xl font-black">{t(category)}</dt>
              <dd className="mt-5 flex flex-wrap gap-2">
                {items.map((technology) => {
                  const learning = technology.learning && <span className="text-sm font-normal">({t("learning")})</span>;
                  return used.has(technology.name) ? (
                    <Link
                      key={technology.name}
                      href={{ pathname: "/projects", query: { tech: technology.name } }}
                      className={`${chip} bg-accent text-on-accent hover:bg-accent-hover`}
                    >
                      {technology.name}
                      {learning}
                      <ArrowIcon />
                    </Link>
                  ) : (
                    <span key={technology.name} className={`${chip} bg-bg`}>
                      {technology.name}
                      {learning}
                    </span>
                  );
                })}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-5 text-sm text-muted">{t("note")}</p>
    </div>
  );
}
