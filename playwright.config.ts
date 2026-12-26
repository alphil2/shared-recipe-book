import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e', timeout: 25_000, workers: process.env.CI ? 2 : 4, fullyParallel: true, reporter: 'line', forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4180/shared-recipe-book/', locale: 'fr-CA', trace: 'retain-on-failure' },
  webServer: { command: 'npx vite build --mode exemple && npx vite preview --mode exemple', url: 'http://localhost:4180/shared-recipe-book/', reuseExistingServer: false },
  projects: [
    { name: 'chromium', use: { ...devices['Pixel 7'] } },
    { name: 'webkit', use: { ...devices['iPhone 15'] } },
  ],
});
