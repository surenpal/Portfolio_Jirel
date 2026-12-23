import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { ADMIN_GITHUB_ID } from "./environment";
import { mailTo, query, signInAs, watchErrors } from "./helpers";

test.describe.configure({ mode: "serial" });

const pages = ["", "/messages", "/projects", "/projects/new", "/profile", "/skills", "/career"];

test("nobody enters without a login", async ({ page }) => {
  for (const path of pages) {
    await page.goto(`/admin${path}`);
    await expect(page, path).toHaveURL(/\/admin\/login/);
  }
  await expect(page.getByRole("button", { name: "Sign in with GitHub" })).toBeVisible();
});

test("another GitHub account is refused, even with a valid session", async ({ page, context }) => {
  await signInAs(context, "9999");
  for (const path of pages) {
    await page.goto(`/admin${path}`);
    await expect(page, path).toHaveURL(/\/admin\/login\?error=no_access/);
  }
});

test("a forged session cookie is refused", async ({ page, context }) => {
  await context.addCookies([{ name: "better-auth.session_token", value: "made-up.c2lnbmF0dXJl", domain: "localhost", path: "/" }]);
  await page.goto("/admin/messages");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("an action refuses to run once the session is gone", async ({ page, context }) => {
  await signInAs(context, ADMIN_GITHUB_ID);
  await page.goto("/admin/profile");
  await context.clearCookies();
  await page.getByLabel("Title (English)").fill("Hacked");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  expect(await query(`SELECT "titleEn" FROM "Profile"`)).toEqual([{ titleEn: "Junior Developer" }]);
});

test("sign-in sends the visitor to GitHub", async ({ page }) => {
  let target = "";
  await page.route("https://github.com/**", (route) => {
    target = route.request().url();
    return route.fulfill({ body: "GitHub" });
  });
  await page.goto("/admin/login");
  await page.getByRole("button", { name: "Sign in with GitHub" }).click();
  await expect.poll(() => target).toContain("https://github.com/login/oauth/authorize");
  expect(new URL(target).searchParams.get("client_id")).toBe("test-client");
});

test.describe("signed in", () => {
  test.beforeEach(({ context }) => signInAs(context, ADMIN_GITHUB_ID));

  test("every admin page is accessible and free of errors", async ({ page }) => {
    const errors = watchErrors(page);
    for (const path of pages) {
      await page.goto(`/admin${path}`);
      await expect(page.locator("h1")).toHaveCount(1);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((item) => `${path} ${item.id}: ${item.nodes[0]?.html}`)).toEqual([]);
    }
    expect(errors).toEqual([]);
  });

  test("a profile change appears on the public site", async ({ page }) => {
    await page.goto("/admin/profile");
    await page.getByLabel("Phone", { exact: true }).fill("+81 3-0000-0000");
    await page.getByLabel("This is a sample number").uncheck();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("status")).toContainText("Saved");
    await page.goto("/ja/contact");
    await expect(page.getByRole("link", { name: "+81 3-0000-0000" })).toHaveAttribute("href", "tel:+81300000000");
  });

  test("the résumé button can be hidden", async ({ page }) => {
    await page.goto("/ja/about");
    await expect(page.locator("a[href='/resume.pdf']")).toBeVisible();
    await page.goto("/admin/profile");
    await page.getByLabel(/^Offer the résumé PDF/).uncheck();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("status")).toContainText("Saved");
    await page.goto("/ja/about");
    await expect(page.locator("a[href='/resume.pdf']")).toHaveCount(0);
  });

  test("a project goes from draft, with a picture, to published, to deleted", async ({ page, request }) => {
    await page.goto("/admin/projects/new");
    await page.getByLabel("Title (Japanese)").fill("新しい作品");
    await page.getByLabel("Title (English)").fill("New work");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Not saved. Check the marked fields.")).toBeVisible();
    await expect(page.getByLabel("Title (English)")).toHaveValue("New work");

    await page.getByLabel("Summary (Japanese)").fill("説明です。");
    await page.getByLabel("Summary (English)").fill("A summary.");
    await page.getByLabel("The problem (Japanese)").fill("課題です。");
    await page.getByLabel("The problem (English)").fill("A problem.");
    await page.getByLabel("Address").fill("new-work");
    await page.getByLabel("Year started").fill("2026");
    await page.getByLabel("React", { exact: true }).check();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "New work" })).toBeVisible();
    expect((await request.get("/en/projects/new-work")).status()).toBe(404);

    const picture = await sharp({ create: { width: 3000, height: 1500, channels: 3, background: "#0e5a48" } }).jpeg().toBuffer();
    await page.getByLabel("Description (Japanese)").fill("緑の画像");
    await page.getByLabel("Description (English)").fill("A green picture");
    await page.getByLabel("Picture", { exact: true }).setInputFiles({ name: "notes.png", mimeType: "image/png", buffer: Buffer.from("not a picture") });
    await page.getByRole("button", { name: "Add picture" }).click();
    await expect(page.getByText("This file is not a picture the site can read")).toBeVisible();
    await page.getByLabel("Picture", { exact: true }).setInputFiles({ name: "green.jpg", mimeType: "image/jpeg", buffer: picture });
    await page.getByRole("button", { name: "Add picture" }).click();
    await expect(page.getByText("Picture added.")).toBeVisible();

    await page.getByLabel("Published").check();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Saved. The site is up to date.")).toBeVisible();

    const editor = page.url();
    await page.goto("/en/projects/new-work");
    const image = page.getByRole("img", { name: "A green picture" });
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
    const [media] = await query<{ id: string }>(`SELECT id FROM "Media"`);
    const file = await request.get(`/media/${media?.id}`);
    expect(file.headers()["content-type"]).toBe("image/webp");
    expect((await sharp(await file.body()).metadata()).width).toBe(2000);

    await page.goto(editor);
    await page.getByRole("button", { name: "Delete this project" }).click();
    await page.getByRole("button", { name: "Yes, delete" }).click();
    await expect(page).toHaveURL(/\/admin\/projects$/);
    expect((await request.get("/en/projects/new-work")).status()).toBe(404);
    expect(await query(`SELECT 1 FROM "Media"`)).toHaveLength(0);
  });

  test("a skill and a career entry can be added and deleted", async ({ page }) => {
    await page.goto("/admin/skills");
    const addSkill = page.locator("section", { hasText: "Add a skill" });
    await addSkill.getByLabel("Name").fill("Docker");
    await addSkill.getByRole("button", { name: "Add" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: "Docker" })).toBeVisible();
    await page.goto("/en/about");
    await expect(page.getByText("Docker")).toBeVisible();
    await page.goto("/admin/skills");
    await page.getByText("Docker").click();
    const skill = page.getByRole("listitem").filter({ hasText: "Docker" });
    await skill.getByRole("button", { name: "Delete" }).click();
    await skill.getByRole("button", { name: "Yes, delete" }).click();
    await expect(page.getByText("Docker")).toHaveCount(0);

    await page.goto("/admin/career");
    await page.locator("#new-titleJa").fill("新しい資格");
    await page.locator("#new-titleEn").fill("New certificate");
    await page.locator("#new-kind").selectOption("CERTIFICATE");
    await page.getByRole("button", { name: "Add" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: "New certificate" })).toBeVisible();
    await page.goto("/ja/about");
    await expect(page.getByText("新しい資格")).toBeVisible();
  });

  test("a message can be read, resent, archived and deleted", async ({ page }) => {
    await page.goto("/admin/messages");
    await page.getByRole("link", { name: /Email failed/ }).click();
    await expect(page.getByText("Mailbox does not exist")).toBeVisible();

    // The address works again, so sending once more succeeds.
    await query(`UPDATE "ContactMessage" SET email = 'fixed@example.com' WHERE email = 'bounce@example.com'`);
    await page.getByRole("button", { name: "Send the unsent emails again" }).click();
    await expect(page.getByText("Confirmation to the visitor: Sent")).toBeVisible();
    expect(mailTo("fixed@example.com")).toHaveLength(1);

    await page.getByRole("button", { name: "Mark as read" }).click();
    await expect(page.getByRole("button", { name: "Mark as read" })).toHaveCount(0);
    await page.getByRole("button", { name: "Archive" }).click();
    await expect(page.getByRole("button", { name: "Move to the inbox" })).toBeVisible();
    await page.getByRole("button", { name: "Delete" }).click();
    await page.getByRole("button", { name: "Yes, delete" }).click();
    await expect(page).toHaveURL(/\/admin\/messages$/);
    expect(await query(`SELECT 1 FROM "ContactMessage" WHERE email = 'fixed@example.com'`)).toHaveLength(0);
  });

  test("signing out ends the session", async ({ page, context }) => {
    await page.goto("/admin");
    const cookies = await context.cookies();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
    await context.addCookies(cookies);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
