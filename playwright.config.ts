import { defineConfig, devices } from '@playwright/test';

const apiPort = '3199';
const build = 'node_modules/.cache/browser-build';
const output = 'node_modules/.cache/browser';

/**
 * The tests use the app as it ships: the production build, against the real API from the repo next to this
 * one, on a database that disappears afterwards. Docker has to be running.
 */
export default defineConfig({
  testDir: 'test',
  outputDir: `${output}/results`,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // Enough to be quick without choking a laptop that is also running the API and its database.
  workers: 4,
  // No retries: a test that passes on the second try is hiding a problem, in the test or in the app.
  retries: 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: `${output}/report` }]],
  use: {
    baseURL: 'http://localhost:5182',
    channel: 'chrome', // the browser that's already installed, here and in the pipeline
    trace: 'retain-on-failure',
    actionTimeout: 10_000,
  },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'], testIgnore: '**/*.phone.spec.ts' },
    { name: 'phone', use: devices['Galaxy S24'], testMatch: '**/*.phone.spec.ts' },
  ],
  webServer: [
    {
      command: 'pnpm dev:throwaway',
      cwd: '../arche-api',
      env: { PORT: apiPort, LOG_LEVEL: 'error' },
      url: `http://localhost:${apiPort}/health`,
      timeout: 90_000,
      reuseExistingServer: false,
    },
    {
      command: `vite build --outDir ${build} --emptyOutDir --logLevel error && vite preview --outDir ${build} --port 5182`,
      env: { VITE_API_URL: '/api', API_PORT: apiPort },
      url: 'http://localhost:5182',
      timeout: 60_000,
      reuseExistingServer: false,
    },
  ],
});
