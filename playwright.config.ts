import { defineConfig } from '@playwright/test'
const port = process.env.STUDY_TEST_PORT || '5187'
export default defineConfig({
  outputDir: process.env.STUDY_TEST_OUTPUT || 'test-results',
  webServer: {
    command: 'node --import tsx server/index.ts --prod',
    url: 'http://127.0.0.1:' + port + '/api/status',
    env: { PORT: port, MODEL_KEY: '', MODEL_BASE_URL: '', MODEL_NAME: '' },
    reuseExistingServer: false,
    timeout: 15000,
  },
  testDir: 'tests',
  testMatch: /.*\.spec\.ts/,
  workers: 1,
  timeout: 36000,
  expect: { timeout: 4500 },
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:' + port,
    launchOptions: {
      executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
      args: [
        '--disable-crash-reporter',
        '--disable-breakpad',
        '--enable-unsafe-swiftshader',
        '--no-first-run',
      ],
    },
    screenshot: 'only-on-failure',
  },
})
