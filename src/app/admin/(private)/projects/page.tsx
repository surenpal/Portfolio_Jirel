import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function ProjectsAdmin() {
  await requireAdmin();
  const projects = await db().project.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-section">Projects</h1>
        <Link href="/admin/projects/new" className="button">
          Add a project
        </Link>
      </div>
      <ul className="border-b border-line">
        {projects.map((project) => (
          <li key={project.id}>
            <Link href={`/admin/projects/${project.id}`} className="flex flex-wrap justify-between gap-x-6 border-t border-line py-4 hover:text-accent">
              <span className="font-bold">{project.titleEn}</span>
              <span className="text-muted">
                {[project.published ? "Published" : "Draft", project.featured && "featured", `position ${project.sortOrder}`].filter(Boolean).join(", ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
