import { describe, expect, it } from "vitest";
import { parseForm } from "@/lib/admin/form";
import { careerSchema, projectSchema } from "@/lib/admin/schemas";

function projectForm(change: Record<string, string> = {}) {
  const form = new FormData();
  const values = {
    slug: "demo",
    year: "2026",
    titleJa: "デモ",
    titleEn: "Demo",
    summaryJa: "説明",
    summaryEn: "Summary",
    problemJa: "",
    problemEn: "",
    approachJa: "",
    approachEn: "",
    learnedJa: "",
    learnedEn: "",
    liveUrl: "",
    repoUrl: "",
    sortOrder: "1",
    ...change,
  };
  for (const [name, value] of Object.entries(values)) form.set(name, value);
  return form;
}

describe("project form", () => {
  it("reads checkboxes and numbers", () => {
    const result = parseForm(projectSchema, projectForm({ published: "on" }));
    expect(result).toMatchObject({ ok: true, data: { published: true, featured: false, sortOrder: 1 } });
  });

  it.each([
    ["slug", "Not Allowed"],
    ["year", "26"],
    ["liveUrl", "javascript:alert(1)"],
    ["titleJa", ""],
    ["sortOrder", "-1"],
  ])("rejects %s = %j", (field, value) => {
    const result = parseForm(projectSchema, projectForm({ [field]: value }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.state.fields ?? {})).toEqual([field]);
  });

  it("asks for the missing language of a case study", () => {
    const result = parseForm(projectSchema, projectForm({ problemJa: "課題" }));
    expect(!result.ok && result.state.fields).toHaveProperty("problemEn");
  });
});

describe("career dates", () => {
  const base = { kind: "WORK", end: "", titleJa: "仕事", titleEn: "Job", descriptionJa: "", descriptionEn: "" };
  it.each([
    ["2023", true],
    ["2023-06", true],
    ["", true],
    ["2023-13", false],
    ["June 2023", false],
  ])("%j is valid: %s", (start, valid) => {
    expect(careerSchema.safeParse({ ...base, start }).success).toBe(valid);
  });
});
