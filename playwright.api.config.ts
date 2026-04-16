import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/api',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [
    ['list'],
    ['junit', { outputFile: 'tests/artifacts/junit/api-results.xml' }],
  ],
  outputDir: 'tests/artifacts/api-test-results',
  use: {
    baseURL: process.env.API_URL || 'http://localhost:3000',
  },
});
