import { describe, expect, it } from "vitest";
import { contactSchema, looksAutomated, readFieldErrors } from "@/lib/contact/schema";

const valid = { name: "山田 太郎", email: "taro@example.com", company: "", body: "採用についてご相談があります。" };

function errorsFor(change: Partial<typeof valid>) {
  const result = contactSchema.safeParse({ ...valid, ...change });
  return result.success ? {} : readFieldErrors(result.error);
}

describe("contact form rules", () => {
  it("accepts a normal message and trims it", () => {
    const result = contactSchema.parse({ ...valid, name: "  山田 太郎 " });
    expect(result.name).toBe("山田 太郎");
  });

  it.each([
    [{ name: " " }, { name: "nameRequired" }],
    [{ name: "a".repeat(81) }, { name: "nameLong" }],
    [{ name: "Win now https://spam.example" }, { name: "nameInvalid" }],
    [{ name: "Taro\r\nBcc: victim@example.com" }, { name: "nameInvalid" }],
    [{ email: "taro@" }, { email: "emailInvalid" }],
    [{ email: "" }, { email: "emailInvalid" }],
    [{ company: "a".repeat(121) }, { company: "companyLong" }],
    [{ body: "短い" }, { body: "bodyShort" }],
    [{ body: "a".repeat(4001) }, { body: "bodyLong" }],
  ])("rejects %j", (change, expected) => {
    expect(errorsFor(change)).toEqual(expected);
  });
});

describe("automated senders", () => {
  it.each([
    [{ trap: "", elapsedMs: "9000" }, false],
    [{ trap: "", elapsedMs: "" }, false],
    [{ trap: "http://spam.example", elapsedMs: "9000" }, true],
    [{ trap: "", elapsedMs: "300" }, true],
    [{ trap: "", elapsedMs: "abc" }, true],
  ])("%j is automated: %s", (form, expected) => {
    expect(looksAutomated(form)).toBe(expected);
  });
});
