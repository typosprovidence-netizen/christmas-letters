import { defineConfig } from '@playwright/test';

const port = 4178;
const baseURL = `http://127.0.0.1:${port}${process.env.CHRISTMAS_LETTERS_BASE ?? '/'}`;

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  use: { baseURL },
  projects: [
    { name: 'chromium', use: { channel: 'chrome' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
