import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { watchErrors } from "./helpers";

const paths = [
  "",
  "/projects",
  "/projects/watashi-no-nihongo",
  "/projects/mela-shopping",
  "/projects/skycast",
  "/projects/portfolio",
  "/about",
  "/contact",
  "/privacy",
];
const sizes = [
  { name: "phone", width: 360, height: 740 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "desktop", width: 1440, height: 900 },
];

for (const locale of ["ja", "en"]) {
  for (const path of paths) {
    test(`/${locale}${path} is sound at every size and in both themes`, async ({ page }) => {
      const errors = watchErrors(page);
      for (const size of sizes) {
        await page.setViewportSize(size);
        const response = await page.goto(`/${locale}${path}`);
        expect(response?.status()).toBe(200);
        await expect(page.locator("h1")).toHaveCount(1);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `sideways scrolling on ${size.name}`).toBeLessThanOrEqual(0);
      }
      await expect(page.locator("html")).toHaveAttribute("lang", locale);

      for (const theme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
        await page.reload();
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((item) => `${theme} ${item.id}: ${item.nodes[0]?.html}`)).toEqual([]);
      }

      // Every picture loads, including those further down.
      for (const image of await page.locator("img").all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
      }
      // Bringing a picture into view must not shift the contents of the panel that crops it.
      const shifted = await page.evaluate(() => [...document.querySelectorAll("main *")].filter((element) => element.scrollTop > 0).map((element) => element.className));
      expect(shifted).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

test("internal links and files all work", async ({ page, request }) => {
  const found = new Set<string>();
  for (const locale of ["ja", "en"]) {
    for (const path of paths) {
      await page.goto(`/${locale}${path}`);
      for (const href of await page.locator("a[href^='/']").evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""))) found.add(href);
    }
  }
  expect(found.size).toBeGreaterThan(20);
  for (const href of found) expect((await request.get(href)).status(), href).toBe(200);
});

test("the first visit is Japanese, even for an English browser", async ({ browser }) => {
  const context = await browser.newContext({ locale: "en-US" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/\/ja$/);
  await context.close();
});

test("the language switch keeps the page and is remembered", async ({ page }) => {
  await page.goto("/ja");
  await page.getByRole("banner").getByRole("button", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("h1")).toContainText("I turn what people say");

  await page.goto("/en/projects/skycast");
  await page.getByRole("banner").getByRole("button", { name: "日本語" }).click();
  await expect(page).toHaveURL(/\/ja\/projects\/skycast$/);
  await page.getByRole("banner").getByRole("button", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/projects\/skycast$/);

  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
});

test("each language shows only its own interface texts", async ({ page }) => {
  const japanese = /[\u3040-\u30ff\u4e00-\u9fff]/;
  for (const path of paths) {
    await page.goto(`/en${path}`);
    // The name of the other language in the switch is meant to be Japanese.
    const text = await page.locator("body").evaluate((body) => {
      const copy = body.cloneNode(true) as HTMLElement;
      copy.querySelectorAll("script, [lang=ja]").forEach((node) => node.remove());
      return copy.textContent ?? "";
    });
    expect(text.match(japanese)?.[0], path).toBeUndefined();
  }
});

test("the theme choice survives a reload", async ({ page }) => {
  await page.goto("/ja");
  await page.getByRole("banner").getByRole("button", { name: /明るい表示/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("projects can be filtered, and the filter is in the address", async ({ page }) => {
  await page.goto("/ja");
  await page.getByRole("link", { name: "PostgreSQL" }).click();
  await expect(page).toHaveURL(/\/ja\/projects\?tech=PostgreSQL/);
  await expect(page.getByRole("status")).toHaveText("2件");
  await page.getByRole("button", { name: "すべて" }).click();
  await expect(page.getByRole("status")).toHaveText("7件");
});

test("the opening examples can be tried, changed and paused", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/en");
  const demo = page.getByRole("group", { name: "Words turning into screens" });
  await demo.getByRole("button", { name: "Show example 2" }).click();
  await expect(demo.getByRole("button", { name: "Change examples automatically" })).toBeVisible();
  await demo.getByRole("button", { name: "Add one Face lotion" }).click();
  await expect(demo.getByText("¥6,000")).toBeVisible();

  for (const button of await demo.getByRole("button", { name: /^Show example/ }).all()) {
    await button.click();
    const wide = await demo.locator(".scene[data-active=true] .screen").evaluate((screen) => screen.scrollWidth - screen.clientWidth);
    expect(wide).toBeLessThanOrEqual(0);
  }

  await demo.getByRole("link", { name: "See SkyCast" }).click();
  await expect(page).toHaveURL(/\/en\/projects\/skycast$/);
});

test("the résumé downloads as a PDF in both languages", async ({ page, request }) => {
  const header = (await request.get("/resume.pdf")).headers()["content-disposition"] ?? "";
  expect(decodeURIComponent(header)).toContain("職務経歴書_ジレルスレンドラ.pdf");
  for (const [locale, name] of [
    ["ja", "職務経歴書（PDF）"],
    ["en", "Résumé in Japanese (PDF)"],
  ]) {
    await page.goto(`/${locale}/about`);
    const link = page.getByRole("link", { name });
    await expect(link).toHaveAttribute("download", "職務経歴書_ジレルスレンドラ.pdf");
    const started = page.waitForEvent("download");
    await link.click();
    const file = await readFile(await (await started).path());
    expect(file.subarray(0, 5).toString()).toBe("%PDF-");
  }
});

test("the phone menu opens, moves and closes with the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ja");
  await page.getByRole("button", { name: "メニュー" }).click();
  const menu = page.getByRole("dialog");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "メニュー" }).click();
  await menu.getByRole("link", { name: "プロフィール" }).click();
  await expect(page).toHaveURL(/\/ja\/about$/);
  await expect(menu).toBeHidden();
});

test("unknown addresses give a 404 page in the right language", async ({ page }) => {
  expect((await page.goto("/ja/nothing-here"))?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("ページが見つかりません");
  expect((await page.goto("/en/projects/nothing-here"))?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Page not found");
});

test("search engines get both languages", async ({ page, request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/ja/projects/skycast");
  expect(sitemap).toContain("/en/projects/skycast");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin");

  await page.goto("/en/about");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", /\/en\/about$/);
  await expect(page.locator("link[hreflang=ja]")).toHaveAttribute("href", /\/ja\/about$/);
  const image = await page.locator("meta[property='og:image']").getAttribute("content");
  expect((await request.get(image ?? "")).status()).toBe(200);
});

test("security headers are set", async ({ request }) => {
  const headers = (await request.get("/ja")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});
