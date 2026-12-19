'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { ProfileDialog } from './Dialogs'
import { useResource } from './api'
import { useLocale } from './i18n'
import { useWatchlist } from './watchlist'

// So teilen sich beide Seiten Suche, Land und Watchlist.
const GuideContext = createContext(null)
export const useGuide = () => useContext(GuideContext)

export function AppShell({ children }) {
  // Über das Session-Cookie erkennt das Backend, wer gerade angemeldet ist.
  const profile = useResource('/api/users/me')
  const channel = useRef(null)
  const router = useRouter()
  useEffect(() => {
    // Alte Lesezeichen mit #watchlist und #entdecken sollen weiter funktionieren.
    function legacyLink() {
      if (window.location.hash === '#watchlist') router.replace('/watchlist')
      if (window.location.hash === '#entdecken') router.replace('/')
    }
    legacyLink()
    window.addEventListener('hashchange', legacyLink)
    return () => window.removeEventListener('hashchange', legacyLink)
  }, [router])

  useEffect(() => {
    // Wenn ich mich in einem anderen Tab abmelde, muss hier auch das Profil neu geladen werden.
    const updates = typeof BroadcastChannel === 'function' ? new BroadcastChannel('streamapp-session') : null
    channel.current = updates
    if (updates) updates.onmessage = profile.retry
    // Beim Zurückblättern kann der Browser die komplette alte Seite aus dem Speicher holen.
    function restore(event) { if (event.persisted) profile.retry() }
    window.addEventListener('pageshow', restore)
    return () => { updates?.close(); window.removeEventListener('pageshow', restore) }
  }, [profile.retry])

  function accountChanged() {
    profile.retry()
    channel.current?.postMessage('changed')
  }

  // Wechselt die Konto-ID, setzt React über den key auch die alte Watchlist und offene Dialoge zurück.
  return <AccountShell key={profile.data?.id || 'guest'} profile={profile} accountChanged={accountChanged}>
    {children}
  </AccountShell>
}

function AccountShell({ profile, accountChanged, children }) {
  const { lang, t, changeLanguage } = useLocale()
  const [country, setCountry] = useState('DE')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(false)
  const user = profile.data
  const watch = useWatchlist(user, country, lang, profile.retry)
  // Gäste sehen auch bei einem direkten Aufruf von /watchlist den Katalog.
  const savedPage = usePathname() === '/watchlist' && Boolean(user)

  return <GuideContext.Provider value={{ user, watch, country, setCountry, query, setQuery }}>
    <header className="row">
      <strong>StreamApp</strong>
      <nav className="row" aria-label={t.nav}>
        <Link href="/" aria-current={!savedPage ? 'page' : undefined}>{t.discover}</Link>
        {user && <Link href="/watchlist" aria-current={savedPage ? 'page' : undefined}>{t.watchlist}</Link>}
      </nav>
      <select aria-label={t.lang} value={lang} onChange={event => changeLanguage(event.target.value)}>
        <option value="de" lang="de">Deutsch</option><option value="en" lang="en">English</option>
      </select>
      <button onClick={() => setEditing(true)}>{user?.name || t.login}</button>
    </header>
    {children}
    {editing && <ProfileDialog profile={profile} onClose={() => setEditing(false)}
      onSaved={() => { setEditing(false); accountChanged() }} />}
  </GuideContext.Provider>
}
