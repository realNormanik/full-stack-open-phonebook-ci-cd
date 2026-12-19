import { defineConfig, devices } from '@playwright/test'

const PORT = 3003

export default defineConfig({
  testDir: './e2e-tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm start --prefix server',
    url: `http://localhost:${PORT}/health`,
    reuseExistingServer: !process.env.CI,
    env: {
      PORT: String(PORT),
      // Never run the tests against the production database
      MONGODB_NAME: process.env.MONGODB_E2E_NAME || 'phonebook_e2e',
    },
  },
})
