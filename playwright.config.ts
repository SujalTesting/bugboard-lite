import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  testMatch: "smoke.spec.ts",
  use: {
    baseURL: "http://127.0.0.1:3000",
  },
  webServer: {
    command: "node dist/server.js",
    url: "http://127.0.0.1:3000/health",
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
