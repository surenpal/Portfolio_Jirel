import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sampleCareer, sampleProfile, sampleProjects, sampleTechnologies } from "@/content/sample";
import { formatMonth, paragraphs } from "@/lib/format";
import en from "../../messages/en.json";
import ja from "../../messages/ja.json";

function keys(value: unknown, path = ""): string[] {
  if (typeof value !== "object" || value === null) return [path];
  return Object.entries(value).flatMap(([key, child]) => keys(child, `${path}.${key}`));
}

/** Every {ja, en} pair inside the sample content. */
function pairs(value: unknown): { ja: string; en: string }[] {
  if (typeof value !== "object" || value === null) return [];
  if ("ja" in value && "en" in value) return [value as { ja: string; en: string }];
  return Object.values(value).flatMap(pairs);
}

describe("both languages", () => {
  it("have the same interface texts", () => {
    expect(keys(ja).sort()).toEqual(keys(en).sort());
  });

  it("are both filled in, or both empty, in the sample content", () => {
    const all = pairs([sampleProfile, sampleProjects, sampleCareer]);
    expect(all.length).toBeGreaterThan(40);
    for (const pair of all) expect(pair.ja === "").toBe(pair.en === "");
  });
});

describe("sample content", () => {
  it("uses only known technologies", () => {
    const known = new Set(sampleTechnologies.map((technology) => technology.name));
    for (const name of sampleProjects.flatMap((project) => project.technologies)) expect(known).toContain(name);
  });

  it("points to pictures that exist", () => {
    for (const image of sampleProjects.flatMap((project) => project.images)) expect(existsSync(`public${image.src}`)).toBe(true);
  });
});

describe("formatting", () => {
  it.each([
    ["2023-06", "ja", "2023年6月"],
    ["2023-06", "en", "Jun 2023"],
    ["2021", "ja", "2021年"],
    ["2021", "en", "2021"],
    ["", "ja", ""],
  ] as const)("shows %j in %s as %j", (value, locale, expected) => {
    expect(formatMonth(value, locale)).toBe(expected);
  });

  it("splits paragraphs at blank lines, with Windows line ends too", () => {
    expect(paragraphs("one\n\ntwo\r\n\r\nthree\nsame")).toEqual(["one", "two", "three\nsame"]);
  });
});
