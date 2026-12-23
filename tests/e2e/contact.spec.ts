import { expect, type Page, test } from "@playwright/test";
import { OWNER_EMAIL } from "./environment";
import { mailTo, query } from "./helpers";

/** Each test poses as another visitor, because the form limits messages per address. */
let visitor = 0;
test.beforeEach(async ({ page }, info) => {
  visitor += 1;
  await page.setExtraHTTPHeaders({ "x-real-ip": `10.${info.workerIndex}.0.${visitor}` });
});

async function fill(page: Page, email: string, body = "採用についてご相談があります。よろしくお願いいたします。") {
  await page.getByLabel("お名前").fill("山田 太郎");
  await page.getByLabel("メールアドレス").fill(email);
  await page.getByLabel("メッセージ").fill(body);
}

const send = (page: Page) => page.getByRole("button", { name: "送信する" }).click();
const HUMAN_PAUSE = 2100;

const deliveries = (email: string) =>
  query<{ kind: string; status: string }>(
    `SELECT d.kind, d.status FROM "EmailDelivery" d JOIN "ContactMessage" m ON m.id = d."messageId" WHERE m.email = $1 ORDER BY d.kind`,
    [email],
  );

test("a message is stored, and both emails go out", async ({ page }) => {
  await page.goto("/ja/contact");
  await fill(page, "taro@example.com");
  await page.getByLabel("会社名").fill("例株式会社");
  await page.waitForTimeout(HUMAN_PAUSE);
  await send(page);
  await expect(page.getByRole("heading", { name: "メッセージを受け取りました" })).toBeVisible();

  const [stored] = await query<Record<string, string>>(`SELECT * FROM "ContactMessage" WHERE email = $1`, ["taro@example.com"]);
  expect(stored).toMatchObject({ name: "山田 太郎", company: "例株式会社", locale: "ja", status: "NEW" });

  await expect.poll(() => deliveries("taro@example.com")).toEqual([
    { kind: "OWNER_NOTICE", status: "SENT" },
    { kind: "VISITOR_CONFIRMATION", status: "SENT" },
  ]);
  expect(mailTo("taro@example.com")).toHaveLength(1);
  const notice = mailTo(OWNER_EMAIL).find((mail) => mail.raw.includes("taro@example.com"));
  expect(notice?.raw).toMatch(/Reply-To: .*taro@example\.com/);
});

test("the confirmation is in the visitor's language and does not repeat their text", async ({ page }) => {
  await page.goto("/en/contact");
  await page.getByLabel("Name").fill("Alex Smith");
  await page.getByLabel("Email", { exact: true }).fill("alex@example.com");
  await page.getByLabel("Message").fill("Buy cheap things at spam.example today");
  await page.waitForTimeout(HUMAN_PAUSE);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("heading", { name: "Your message has arrived" })).toBeVisible();
  await expect.poll(() => mailTo("alex@example.com").length).toBe(1);
  const raw = mailTo("alex@example.com")[0]?.raw ?? "";
  expect(raw).toContain("Hello Alex Smith");
  expect(raw).not.toContain("spam.example");
});

test("mistakes are explained, and what was typed stays", async ({ page }) => {
  await page.goto("/ja/contact");
  await page.getByLabel("お名前").fill("山田 太郎");
  await page.getByLabel("メールアドレス").fill("taro@");
  await send(page);
  await expect(page.getByRole("alert").filter({ hasText: "入力内容をご確認ください。" })).toBeFocused();
  await expect(page.getByLabel("メールアドレス")).toHaveAccessibleDescription("メールアドレスの形式を確認してください。");
  await expect(page.getByLabel("メッセージ")).toHaveAccessibleDescription("メッセージは10文字以上で入力してください。");
  await expect(page.getByLabel("お名前")).toHaveValue("山田 太郎");
  await expect(page.getByLabel("メールアドレス")).toHaveValue("taro@");
});

test("automated senders are dropped without a trace", async ({ page }) => {
  await page.goto("/ja/contact");
  await fill(page, "bot@example.com");
  await page.locator("input[name=website]").evaluate((input: HTMLInputElement) => (input.value = "http://spam.example"));
  await page.waitForTimeout(HUMAN_PAUSE);
  await send(page);
  await expect(page.getByRole("heading", { name: "メッセージを受け取りました" })).toBeVisible();
  expect(await query(`SELECT 1 FROM "ContactMessage" WHERE email = 'bot@example.com'`)).toHaveLength(0);
});

test("one address can send five messages an hour, not six", async ({ page }) => {
  test.slow();
  for (let count = 1; count <= 6; count += 1) {
    await page.goto("/ja/contact");
    await fill(page, `many${count}@example.com`);
    await page.waitForTimeout(HUMAN_PAUSE);
    await send(page);
    const outcome = count <= 5 ? page.getByRole("heading", { name: "メッセージを受け取りました" }) : page.getByText("短い時間に多くの送信がありました", { exact: false });
    await expect(outcome).toBeVisible();
  }
  expect(await query(`SELECT 1 FROM "ContactMessage" WHERE email LIKE 'many%'`)).toHaveLength(5);
  const keys = await query<{ key: string }>(`SELECT key FROM "RateLimit"`);
  expect(keys.some(({ key }) => key.includes("10."))).toBe(false);
});

test("a failed email keeps the message and is recorded", async ({ page }) => {
  await page.goto("/ja/contact");
  await fill(page, "bounce@example.com");
  await page.waitForTimeout(HUMAN_PAUSE);
  await send(page);
  await expect(page.getByRole("heading", { name: "メッセージを受け取りました" })).toBeVisible();
  await expect.poll(() => deliveries("bounce@example.com")).toEqual([
    { kind: "OWNER_NOTICE", status: "SENT" },
    { kind: "VISITOR_CONFIRMATION", status: "FAILED" },
  ]);
});
