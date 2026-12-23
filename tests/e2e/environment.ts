/** Settings of the test server. It uses its own database and a local mail server, never real services. */

export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgresql://portfolio:portfolio@localhost:5432/portfolio_test";
export const TEST_SECRET = "only-for-tests-0123456789-0123456789-abcdef";
export const ADMIN_GITHUB_ID = "1001";
export const SMTP_PORT = 2526;
export const MAIL_FILE = "test-results/mail.jsonl";
export const OWNER_EMAIL = "owner@example.com";

export const serverEnv = (port: number): Record<string, string> => ({
  SITE_URL: `http://localhost:${port}`,
  DATABASE_URL: TEST_DATABASE_URL,
  // Migrations prefer this address, so it must never come from a local .env file.
  DATABASE_URL_UNPOOLED: TEST_DATABASE_URL,
  BETTER_AUTH_SECRET: TEST_SECRET,
  GITHUB_CLIENT_ID: "test-client",
  GITHUB_CLIENT_SECRET: "test-client-secret",
  ADMIN_GITHUB_ID,
  SMTP_HOST: "localhost",
  SMTP_PORT: String(SMTP_PORT),
  SMTP_USER: "",
  SMTP_PASSWORD: "",
  MAIL_FROM: "portfolio@example.com",
  CONTACT_NOTIFY_EMAIL: OWNER_EMAIL,
});
