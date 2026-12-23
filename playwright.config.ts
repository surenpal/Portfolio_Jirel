import { defineConfig } from "@playwright/test";
import { serverEnv } from "./tests/e2e/environment";

const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  fullyParallel: true,
  workers: 3,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [
    { name: "site", testIgnore: /admin\.spec/ },
    // The admin tests change content that the site tests read.
    { name: "admin", testMatch: /admin\.spec/, dependencies: ["site"] },
  ],
  webServer: {
    command: `npm run db:prepare-test && npm run build && npx next start --port ${PORT}`,
    url: `http://localhost:${PORT}/ja`,
    timeout: 180_000,
    env: serverEnv(PORT),
  },
});
