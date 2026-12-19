import { defineConfig, devices } from '@playwright/test'

const URL = 'http://localhost:4173'
const chrome = devices['Desktop Chrome']

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: URL,
    trace: 'retain-on-failure',
    // WebGL without a GPU, so that the particle paths run and not only their fallbacks.
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  },
  projects: [
    { name: 'desktop', use: { ...chrome, viewport: { width: 1280, height: 800 } } },
    { name: 'narrow', use: { ...chrome, viewport: { width: 360, height: 740 } } },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: URL,
    reuseExistingServer: false,
  },
})
