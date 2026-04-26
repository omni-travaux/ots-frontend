// Install browsers under node_modules (`npx playwright install chromium`) so runs work even when
// a parent process sets PLAYWRIGHT_BROWSERS_PATH to an empty cache (e.g. IDE sandbox).
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'

import { defineConfig, devices } from '@playwright/test'

/**
 * Vite dev server is configured for port 3000 in vite.config.ts.
 * Playwright uses the same origin so tests match local `npm run dev`.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev',
    url: 'http://127.0.0.1:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
