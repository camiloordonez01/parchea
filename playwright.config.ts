import { defineConfig, devices } from '@playwright/test';

const previewBaseURL = 'http://127.0.0.1:4173';
const harnessBaseURL = 'http://127.0.0.1:4174';

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.spec.ts',
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: 1,
  reporter: 'list',
  // Fixture cases explicitly navigate to this dev-only origin. Ordinary tests
  // use preview so the main journey exercises the production bundle.
  metadata: { harnessBaseURL },
  use: {
    baseURL: previewBaseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'npm run build && npm run preview',
      url: previewBaseURL,
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -- --port 4174 --mode e2e',
      url: harnessBaseURL,
      reuseExistingServer: false,
    },
  ],
});
