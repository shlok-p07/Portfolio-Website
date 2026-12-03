// Browser tests for ShlokOS (/os/) and the simple site (/), against the production build.
import { defineConfig, devices } from "@playwright/test";

const CI = !!process.env.CI;
export default defineConfig({
  testDir: "tests",
  timeout: 240_000,
  expect: { timeout: 10_000 },
  retries: CI ? 1 : 0,
  workers: CI ? 2 : 3,
  reporter: CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://127.0.0.1:4173", trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    // vite preview serves dist/ and proxies /le to LevelEdge's API like vercel.json does in production
    command: "npm run build && npx vite preview --port 4173 --strictPort --host 127.0.0.1",
    url: "http://127.0.0.1:4173/os/",
    reuseExistingServer: !CI,
    timeout: 180_000,
  },
});
