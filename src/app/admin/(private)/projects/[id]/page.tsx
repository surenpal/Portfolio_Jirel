import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton, AdminForm, type FieldSpec } from "@/components/admin/form";
import type { Project } from "@/generated/prisma/client";
import { addProjectImage, deleteProject, deleteProjectImage, makeCoverImage, saveProject } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

function projectFields(project: Project | null, nextPosition: number): FieldSpec[] {
  const text = (name: keyof Project & string, label: string, hint?: string): FieldSpec => ({ kind: "text", name, label, hint, value: String(project?.[name] ?? "") });
  const area = (name: keyof Project & string, label: string, rows = 3): FieldSpec => ({ kind: "area", name, label, rows, value: String(project?.[name] ?? "") });
  return [
    text("titleJa", "Title (Japanese)"),
    text("titleEn", "Title (English)"),
    area("summaryJa", "Summary (Japanese)"),
    area("summaryEn", "Summary (English)"),
    area("problemJa", "The problem (Japanese)", 5),
    area("problemEn", "The problem (English)", 5),
    area("approachJa", "What you did (Japanese)", 8),
    area("approachEn", "What you did (English)", 8),
    area("learnedJa", "What you learned (Japanese)", 5),
    area("learnedEn", "What you learned (English)", 5),
    text("slug", "Address", "For example skycast, which gives /ja/projects/skycast"),
    text("year", "Year started"),
    { kind: "url", name: "liveUrl", label: "Live site", value: project?.liveUrl ?? "" },
    { kind: "url", name: "repoUrl", label: "Public code", value: project?.repoUrl ?? "" },
    { kind: "number", name: "sortOrder", label: "Position", hint: "Lower numbers come first", value: project?.sortOrder ?? nextPosition },
    { kind: "check", name: "published", label: "Published", value: project?.published ?? false },
    { kind: "check", name: "featured", label: "Featured on the home page", hint: "The first three with a case study are shown", value: project?.featured ?? false },
    { kind: "check", name: "codePrivate", label: "Say that the code is private", value: project?.codePrivate ?? false },
  ];
}

export default async function ProjectEditor({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const isNew = id === "new";
  const [project, technologies, count] = await Promise.all([
    isNew
      ? null
      : db().project.findUnique({ where: { id }, include: { technologies: { select: { id: true } }, images: { orderBy: { sortOrder: "asc" } } } }),
    db().technology.findMany({ orderBy: { sortOrder: "asc" } }),
    db().project.count(),
  ]);
  if (!isNew && !project) notFound();
  const chosen = new Set(project?.technologies.map((technology) => technology.id));

  return (
    <>
      <Link href="/admin/projects" className="link">
        All projects
      </Link>
      <h1 className="mt-4 mb-2 text-section">{project?.titleEn ?? "New project"}</h1>
      <p className="mb-8 max-w-[46rem] text-muted">
        A project gets its own page once “The problem” is filled in. Leave an empty line between paragraphs.
      </p>
      <AdminForm action={saveProject} id={project?.id} fields={projectFields(project, count)}>
        <fieldset>
          <legend className="mb-1 text-sm font-bold">Built with</legend>
          <div className="flex flex-wrap gap-x-6">
            {technologies.map((technology) => (
              <label key={technology.id} className="flex min-h-11 items-center gap-2">
                <input type="checkbox" name="technologies" value={technology.id} defaultChecked={chosen.has(technology.id)} className="size-5 accent-accent" />
                {technology.name}
              </label>
            ))}
          </div>
        </fieldset>
      </AdminForm>

      {project && (
        <>
          <section className="mt-16 border-t border-line pt-8">
            <h2 className="mb-6 text-2xl">Pictures</h2>
            <ul className="mb-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {project.images.map((image, index) => (
                <li key={image.id}>
                  <Image src={image.src} width={image.width} height={image.height} alt={image.altEn} sizes="24rem" className="aspect-[3/2] w-full border border-line bg-surface object-contain" />
                  <p className="mt-2 text-sm text-muted">{image.altEn}</p>
                  <div className="flex flex-wrap gap-x-5">
                    {index === 0 ? <span className="flex min-h-11 items-center">Cover</span> : <ActionButton action={makeCoverImage} id={image.id} label="Use as cover" />}
                    <ActionButton action={deleteProjectImage} id={image.id} label="Delete" confirm="Delete this picture?" />
                  </div>
                </li>
              ))}
            </ul>
            <h3 className="mb-4 text-xl">Add a picture</h3>
            <AdminForm
              action={addProjectImage}
              id={project.id}
              submit="Add picture"
              resetOnSave
              fields={[
                { kind: "text", name: "altJa", label: "Description (Japanese)", hint: "Read aloud to people who cannot see the picture", value: "" },
                { kind: "text", name: "altEn", label: "Description (English)", value: "" },
                { kind: "file", name: "file", label: "Picture", hint: "PNG, JPEG, WebP or AVIF, up to 4 MB" },
              ]}
            />
          </section>
          <section className="mt-16 border-t border-line pt-6">
            <ActionButton action={deleteProject} id={project.id} label="Delete this project" confirm="Delete the project and its pictures for good?" />
          </section>
        </>
      )}
    </>
  );
}
