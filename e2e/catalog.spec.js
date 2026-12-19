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

test('Social Login verwendet den Startlink des Backends und erklärt einen Kontokonflikt', async ({ page }) => {
  // Für diesen Test spielen wir die Rückleitung von Auth0 direkt im Browser nach.
  await page.route('**/api/auth/providers', route => route.fulfill({ json: { auth0: '/api/auth/authorize/auth0' } }))
  await page.route('**/api/auth/authorize/auth0', route => route.fulfill({
    status: 302, headers: { location: '/?login=conflict' },
  }))
  await page.goto('/')
  await page.getByRole('button', { name: 'Anmelden', exact: true }).click()
  await page.getByRole('button', { name: 'Social Login über Auth0' }).click()
  await expect(page.getByText(/Zu dieser E-Mail-Adresse gibt es schon ein Konto/)).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('link', { name: 'Watchlist' })).toHaveCount(0)
  await page.reload()
  await expect(page.getByText(/Zu dieser E-Mail-Adresse gibt es schon ein Konto/)).toHaveCount(0)
})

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
  await expect(detail.getByRole('link', { name: 'Netflix' })).toHaveAttribute('href', 'https://www.netflix.com/search?q=Blaue%20Stunde')
  await expect(detail.locator('svg')).toHaveCount(0)
  await detail.getByRole('combobox').selectOption('AT')
  await expect(detail.getByText(/Prime Video/)).toBeVisible()
  await expect(detail.getByRole('button', { name: /Watchlist/ })).toHaveCount(0)
})

test('Eine Leihe lässt die Karte sichtbar und ein Klick wechselt die Anbieter', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Nordgrat', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('link', { name: 'Prime Video' })).toHaveAttribute('href', 'https://www.primevideo.com/search?phrase=Nordgrat')
  await expect(dialog.getByText('Leihe', { exact: true })).toBeVisible()
  // Nur AT (Abo) und FR (kostenlos) zählen. Die beiden Leihländer bleiben grau.
  const map = dialog.locator('svg')
  await expect(map.locator('path.available')).toHaveCount(2)
  await expect(map.locator('[data-country="AT"]')).toHaveClass('available')
  const france = map.locator('[data-country="FR"]')
  await expect(france).toHaveClass('available')

  const width = (await map.boundingBox()).width
  await dialog.getByRole('button', { name: 'Vergrößern' }).click()
  await expect.poll(async () => (await map.boundingBox()).width).toBeGreaterThan(width * 1.4)
  await france.hover()
  await expect(dialog.getByRole('tooltip')).toHaveText('Frankreich')
  await france.click()
  // Der Film bleibt offen, das Land gilt auch nach dem Schließen des Dialogs.
  await expect(dialog.getByRole('heading', { name: 'Nordgrat' })).toBeVisible()
  await expect(dialog.getByRole('combobox')).toHaveValue('FR')
  await expect(dialog.getByRole('link', { name: 'ARTE' })).toHaveAttribute('href', 'https://www.arte.tv/fr/search/?q=Nordgrat')
  await expect(dialog.getByText('Kostenlos', { exact: true })).toBeVisible()
  await expect(map).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.getByLabel('Land', { exact: true })).toHaveValue('FR')
})

test('Bei reinem Kaufangebot ersetzt die Meldung die Karte', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Zwischen den Bäumen' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('Nur als Kauf erhältlich', { exact: true })).toBeVisible()
  await expect(dialog.getByRole('link', { name: 'Apple TV' })).toHaveAttribute('href', 'https://tv.apple.com/de/search?term=Zwischen%20den%20B%C3%A4umen')
  await expect(dialog.locator('svg')).toHaveCount(0)
})

test('Ohne lokalen Anbieter führt die Karte zum Angebot im Ausland', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Land', { exact: true }).selectOption('AT')
  await page.getByRole('button', { name: 'Hinter den Dünen' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('Für dieses Land sind keine Anbieter erfasst.')).toBeVisible()
  // In Deutschland gibt es nur einen Kauf. Das einzige Land mit Abo sind die USA.
  await expect(dialog.locator('path.available')).toHaveAttribute('data-country', 'US')
  await dialog.getByRole('button', { name: 'USA', exact: true }).click()
  await expect(dialog.getByRole('link', { name: 'Prime Video' })).toBeVisible()
  await expect(dialog.locator('svg')).toHaveCount(0)
})

test('Auf dem Handy sind die Länder auch über ihren übersetzten Namen auswählbar', async ({ browser }) => {
  const page = await browser.newPage({ locale: 'en-US', hasTouch: true, viewport: { width: 360, height: 800 } })
  try {
    await page.goto('/')
    await page.getByRole('button', { name: 'North Ridge' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('region', { name: 'On demand in other countries' })).toBeVisible()
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    await dialog.getByRole('button', { name: 'Austria', exact: true }).tap()
    await expect(dialog.getByText('Subscription', { exact: true })).toBeVisible()
    await expect(dialog.getByRole('combobox')).toHaveValue('AT')
    await expect(dialog.locator('svg')).toHaveCount(0)
  } finally { await page.close() }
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
