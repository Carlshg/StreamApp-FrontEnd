import { AppShell } from '../AppShell'
import { LocaleProvider } from '../i18n'
import '../style.css'

export const metadata = { title: 'StreamApp · Filmkatalog' }

// Beim Seitenwechsel bleiben die Sprache und das geladene Profil im gemeinsamen Layout.
export default function RootLayout({ children }) {
  return <html lang="de">
    <body><LocaleProvider><AppShell>{children}</AppShell></LocaleProvider></body>
  </html>
}
