import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    locale: 'de-DE',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
})
