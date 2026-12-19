import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    // Die Tests suchen die Buttons anfangs über ihre deutschen Namen.
    locale: 'de-DE',
    // Mit CHROMIUM_PATH kann ich einen schon installierten Browser nehmen.
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
})
