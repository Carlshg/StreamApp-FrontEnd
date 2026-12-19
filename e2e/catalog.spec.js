import { test, expect } from '@playwright/test'

const password = 'beispiel-2026'
// Pro Registrierung eine frische Adresse, damit ich den Test mehrmals laufen lassen kann.
const email = () => 'film-' + crypto.randomUUID() + '@example.org'

async function account(page, address, create = false) {
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  const dialog = page.getByRole('dialog')
  if (create) {
    await dialog.getByRole('button', { name: 'Konto erstellen' }).click()
    await dialog.getByLabel('Anzeigename').fill('Lena')
  }
  await dialog.getByLabel('E-Mail-Adresse').fill(address)
  await dialog.getByLabel('Passwort').fill(password)
  await dialog.getByRole('button', { name: create ? 'Konto erstellen' : 'Anmelden' }).click()
  await expect(page.getByRole('button', { name: 'Lena', exact: true })).toBeVisible()
}

async function logout(page) {
  await page.getByRole('button', { name: 'Lena', exact: true }).click()
  await page.getByRole('button', { name: 'Abmelden' }).click()
  await expect(page.getByRole('link', { name: 'Watchlist' })).toHaveCount(0)
}

test('Gast kann suchen und das Land wechseln, auch mit alter Browser-Watchlist', async ({ page }) => {
  // So sah die lokale Liste früher aus. Als Gast darf ich sie heute nicht mehr sehen.
  await page.addInitScript(() => localStorage.setItem('streamapp.watchlist.v1', '["blaue-stunde"]'))
  await page.goto('/#watchlist')
  await expect(page).toHaveURL(/\/watchlist$/)
  await expect(page.getByRole('heading', { name: 'Filme entdecken' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Watchlist' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Zur Watchlist/ })).toHaveCount(0)
  await page.getByRole('searchbox').fill('blaue')
  await expect(page.locator('.movies li')).toHaveCount(1)
  await page.getByRole('button', { name: 'Blaue Stunde', exact: true }).click()
  const detail = page.getByRole('dialog')
  await expect(detail.getByText('Netflix', { exact: false })).toBeVisible()
  await detail.getByRole('combobox').selectOption('AT')
  await expect(detail.getByText(/Prime Video/)).toBeVisible()
  await expect(detail.getByRole('button', { name: /Watchlist/ })).toHaveCount(0)
})

test('Gespeicherte Filme folgen dem Konto im selben und in einem neuen Browser', async ({ page, browser }) => {
  const first = email()
  await page.goto('/')
  await account(page, first, true)
  await page.getByRole('button', { name: 'Zur Watchlist hinzufügen · Blaue Stunde' }).click()
  await page.getByRole('link', { name: 'Watchlist' }).click()
  await expect(page).toHaveURL(/\/watchlist$/)
  await expect(page.locator('.movies li')).toHaveCount(1)
  await logout(page)
  // Gleicher Browser, anderes Konto. Der Film vom ersten Konto darf hier nicht auftauchen.
  await account(page, email(), true)
  await page.getByRole('link', { name: 'Watchlist' }).click()
  await expect(page.getByText('Deine Watchlist ist leer')).toBeVisible()

  // Neuer Browserkontext ohne die bisherigen Cookies, diesmal mit Handybreite.
  const fresh = await browser.newContext({ locale: 'de-DE', viewport: { width: 360, height: 800 } })
  try {
    const next = await fresh.newPage()
    await next.goto(page.url())
    await account(next, first)
    await next.getByRole('link', { name: 'Watchlist' }).click()
    await next.getByLabel('Land', { exact: true }).selectOption('AT')
    await next.getByLabel('Sprache').selectOption('en')
    await expect(next.getByLabel('Country', { exact: true })).toHaveValue('AT')
    await next.getByRole('button', { name: 'Blue Hour', exact: true }).click()
    await expect(next.getByRole('dialog').getByText(/Prime Video/)).toBeVisible()
    await next.keyboard.press('Escape')
    await next.reload()
    await next.getByRole('button', { name: 'Remove from watchlist · Blue Hour' }).click()
    await expect(next.getByText('Your watchlist is empty')).toBeVisible()
    expect(await next.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  } finally { await fresh.close() }
})

test('Direkte Seitenaufrufe übernehmen die gespeicherte Sprache ohne Hydrierungsfehler', async ({ page }) => {
  // Fehler beim Start von React können schon auftreten, bevor die Seite fertig geladen hat.
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => localStorage.setItem('streamapp.lang', 'en'))
  await page.goto('/watchlist')
  await expect(page.getByRole('heading', { name: 'Discover films' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.getByRole('link', { name: 'Discover' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('button', { name: 'Blue Hour', exact: true })).toBeVisible()
  expect(errors).toEqual([])
})
