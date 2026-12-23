import { AdminForm, type FieldSpec } from "@/components/admin/form";
import { profileRow } from "@/content/rows";
import { saveProfile } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { getProfile } from "@/lib/content";

type Row = ReturnType<typeof profileRow>;
type TextKey = { [K in keyof Row]: Row[K] extends string ? K : never }[keyof Row];
type FlagKey = { [K in keyof Row]: Row[K] extends boolean ? K : never }[keyof Row];

export default async function ProfileAdmin() {
  await requireAdmin();
  const row = profileRow(await getProfile());
  const text = (name: TextKey, label: string, hint?: string): FieldSpec => ({ kind: "text", name, label, hint, value: row[name] });
  const area = (name: TextKey, label: string, rows: number): FieldSpec => ({ kind: "area", name, label, rows, value: row[name] });
  const flag = (name: FlagKey, label: string, hint?: string): FieldSpec => ({ kind: "check", name, label, hint, value: row[name] });

  return (
    <>
      <h1 className="mb-8 text-section">Profile</h1>
      <AdminForm
        action={saveProfile}
        fields={[
          text("nameJa", "Name (Japanese)"),
          text("nameEn", "Name (English)"),
          text("titleJa", "Title (Japanese)"),
          text("titleEn", "Title (English)"),
          text("locationJa", "Location (Japanese)"),
          text("locationEn", "Location (English)"),
          area("introJa", "Introduction on the home page (Japanese)", 5),
          area("introEn", "Introduction on the home page (English)", 5),
          area("bioJa", "Longer profile (Japanese)", 12),
          area("bioEn", "Longer profile (English)", 12),
          text("email", "Email"),
          text("phone", "Phone"),
          flag("showEmail", "Show the email address"),
          flag("showPhone", "Show the phone number"),
          flag("showResume", "Offer the résumé PDF (add public/resume.pdf first)"),
          flag("phoneIsSample", "This is a sample number", "It is labelled as a sample and cannot be called"),
          text("githubUrl", "GitHub"),
          text("linkedinUrl", "LinkedIn"),
        ]}
      />
      <p className="mt-10 max-w-[46rem] text-muted">
        The home page shows the second paragraph of the longer profile. The photo and the résumé are files in the repository: public/images/profile.webp and public/resume.pdf.
      </p>
    </>
  );
}
