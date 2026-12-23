import { ActionButton, AdminForm, type FieldSpec } from "@/components/admin/form";
import type { Technology } from "@/generated/prisma/client";
import { deleteTechnology, saveTechnology } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const options = [
  { value: "FRONTEND", label: "Front end" },
  { value: "BACKEND", label: "Back end" },
  { value: "DATA", label: "Databases" },
  { value: "TOOL", label: "Tools" },
];

const fields = (technology: Technology | null, position: number): FieldSpec[] => [
  { kind: "text", name: "name", label: "Name", value: technology?.name ?? "" },
  { kind: "select", name: "category", label: "Group", value: technology?.category ?? "FRONTEND", options },
  { kind: "number", name: "sortOrder", label: "Position", value: technology?.sortOrder ?? position },
  { kind: "check", name: "learning", label: "Still learning", value: technology?.learning ?? false },
];

export default async function SkillsAdmin() {
  await requireAdmin();
  const technologies = await db().technology.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
  return (
    <>
      <h1 className="mb-8 text-section">Skills</h1>
      <section className="mb-12">
        <h2 className="mb-4 text-2xl">Add a skill</h2>
        <AdminForm action={saveTechnology} fields={fields(null, technologies.length)} submit="Add" resetOnSave />
      </section>
      <ul className="border-b border-line">
        {technologies.map((technology) => (
          <li key={technology.id} className="border-t border-line">
            <details>
              <summary className="cursor-pointer py-4">
                <span className="font-bold">{technology.name}</span>
                <span className="ml-3 text-muted">
                  {options.find((option) => option.value === technology.category)?.label}
                  {technology.learning && ", still learning"}
                </span>
              </summary>
              <div className="pb-6">
                <AdminForm action={saveTechnology} id={technology.id} fields={fields(technology, 0)} />
                <ActionButton action={deleteTechnology} id={technology.id} label="Delete" confirm={`Delete ${technology.name}? It also disappears from its projects.`} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
