import { useTranslations } from "next-intl";
import { type Project, type Technology, technologyCategories } from "@/content/types";
import { Link } from "@/i18n/navigation";

export function SkillList({ technologies, projects }: { technologies: Technology[]; projects: Project[] }) {
  const t = useTranslations("skills");
  const used = new Set(projects.flatMap((project) => project.technologies));
  return (
    <div>
      <dl className="border-b border-line">
        {technologyCategories.map((category) => {
          const items = technologies.filter((technology) => technology.category === category);
          if (items.length === 0) return null;
          return (
            <div key={category} className="grid gap-x-8 gap-y-1 border-t border-line py-5 sm:grid-cols-[10rem_1fr]">
              <dt className="text-muted">{t(category)}</dt>
              <dd className="flex flex-wrap gap-x-7 gap-y-1 text-lg">
                {items.map((technology) => (
                  <span key={technology.name}>
                    {used.has(technology.name) ? (
                      <Link href={{ pathname: "/projects", query: { tech: technology.name } }} className="link">
                        {technology.name}
                      </Link>
                    ) : (
                      technology.name
                    )}
                    {technology.learning && <span className="ml-1.5 text-sm text-muted">({t("learning")})</span>}
                  </span>
                ))}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-4 text-sm text-muted">{t("note")}</p>
    </div>
  );
}
