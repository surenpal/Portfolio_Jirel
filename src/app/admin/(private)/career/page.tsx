import { ActionButton, AdminForm, type FieldSpec } from "@/components/admin/form";
import type { CareerEntry } from "@/generated/prisma/client";
import { deleteCareerEntry, saveCareerEntry } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const options = [
  { value: "WORK", label: "Work" },
  { value: "EDUCATION", label: "Education" },
  { value: "CERTIFICATE", label: "Certificate" },
];

const fields = (entry: CareerEntry | null): FieldSpec[] => [
  { kind: "text", name: "titleJa", label: "Title (Japanese)", value: entry?.titleJa ?? "" },
  { kind: "text", name: "titleEn", label: "Title (English)", value: entry?.titleEn ?? "" },
  { kind: "area", name: "descriptionJa", label: "Description (Japanese)", value: entry?.descriptionJa ?? "" },
  { kind: "area", name: "descriptionEn", label: "Description (English)", value: entry?.descriptionEn ?? "" },
  { kind: "text", name: "start", label: "Start", hint: "A year such as 2023, or a month such as 2023-06", value: entry?.start ?? "" },
  { kind: "text", name: "end", label: "End", value: entry?.end ?? "" },
  { kind: "select", name: "kind", label: "Type", value: entry?.kind ?? "WORK", options },
  { kind: "check", name: "current", label: "Still ongoing", value: entry?.current ?? false },
];

export default async function CareerAdmin() {
  await requireAdmin();
  const entries = await db().careerEntry.findMany({ orderBy: [{ kind: "asc" }, { start: "desc" }] });
  return (
    <>
      <h1 className="mb-8 text-section">Career</h1>
      <ul className="mb-12 border-b border-line">
        {entries.map((entry) => (
          <li key={entry.id} className="border-t border-line">
            <details>
              <summary className="cursor-pointer py-4">
                <span className="font-bold">{entry.titleEn}</span>
                <span className="ml-3 text-muted">
                  {[options.find((option) => option.value === entry.kind)?.label, entry.start].filter(Boolean).join(", ")}
                </span>
              </summary>
              <div className="pb-6">
                <AdminForm action={saveCareerEntry} id={entry.id} fields={fields(entry)} />
                <ActionButton action={deleteCareerEntry} id={entry.id} label="Delete" confirm="Delete this entry?" />
              </div>
            </details>
          </li>
        ))}
      </ul>
      <h2 className="mb-4 text-2xl">Add an entry</h2>
      <AdminForm action={saveCareerEntry} fields={fields(null)} submit="Add" resetOnSave />
    </>
  );
}
