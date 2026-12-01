import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CountrySelect, MovieList, RequestStatus } from './Catalog'
import { MovieDialog, ProfileDialog } from './Dialogs'
import { useResource } from './api'
import { useWatchlist } from './watchlist'
import { LocaleProvider, useLocale } from './i18n'
import './style.css'

function App() {
  const profile = useResource('/api/users/me')
  const channel = useRef(null)
  useEffect(() => {
    const updates = new BroadcastChannel('streamapp-session')
    channel.current = updates
    updates.onmessage = profile.retry
    function restore(event) { if (event.persisted) profile.retry() }
    window.addEventListener('pageshow', restore)
    return () => { updates.close(); window.removeEventListener('pageshow', restore) }
  }, [profile.retry])

  function accountChanged() {
    profile.retry()
    channel.current?.postMessage('changed')
  }

  return <Guide key={profile.data?.id || 'guest'} profile={profile} accountChanged={accountChanged} />
}

function Guide({ profile, accountChanged }) {
  const { lang, t, changeLanguage } = useLocale()
  const user = profile.data
  const [country, setCountry] = useState('DE')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [number, setNumber] = useState(1)
  const [selected, setSelected] = useState(null)
  const [editing, setEditing] = useState(false)
  const [hash, setHash] = useState(() => window.location.hash)
  const savedPage = Boolean(user && hash === '#watchlist')
  const watch = useWatchlist(user, country, lang, profile.retry)
  const params = new URLSearchParams({ country, lang, q: search, page: number })
  const catalog = useResource(savedPage ? null : '/api/catalog?' + params)
  const resource = savedPage ? watch : catalog
  const movies = savedPage ? watch.data : catalog.data?.movies

  useEffect(() => {
    function navigate() {
      setHash(window.location.hash)
      setNumber(1)
      setSelected(null)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => { setSearch(query.trim()); setNumber(1) }, 250)
    return () => clearTimeout(timer)
  }, [query])

  function chooseCountry(code) { setCountry(code); setNumber(1) }

  return <>
    <header className="row">
      <strong>StreamApp</strong>
      <nav className="row" aria-label={t.nav}>
        <a href="#entdecken" aria-current={!savedPage ? 'page' : undefined}>{t.discover}</a>
        {user && <a href="#watchlist" aria-current={savedPage ? 'page' : undefined}>{t.watchlist}</a>}
      </nav>
      <select aria-label={t.lang} value={lang} onChange={event => changeLanguage(event.target.value)}>
        <option value="de" lang="de">Deutsch</option><option value="en" lang="en">English</option>
      </select>
      <button onClick={() => setEditing(true)}>{user?.name || t.login}</button>
    </header>

    <main>
      <h1>{savedPage ? t.watchTitle : t.discoverTitle}</h1>
      <div className="row">
        {!savedPage && <input type="search" maxLength={200} aria-label={t.search} placeholder={t.search}
          value={query} onChange={event => setQuery(event.target.value)} />}
        <CountrySelect country={country} onChange={chooseCountry} />
      </div>
      {watch.failed && <p role="alert">{t.watchError}</p>}
      {user && !savedPage && watch.error && <RequestStatus resource={watch} />}
      {resource.loading || resource.error ? <RequestStatus resource={resource} /> : movies && <>
        <p><small>{movies.length} {movies.length === 1 ? t.film : t.films}
          {catalog.data?.source === 'demo' && ' · ' + t.demoLabel}</small></p>
        {movies.length ? <MovieList movies={movies} onOpen={setSelected} watchlist={user ? watch : null} />
          : <p>{savedPage ? t.emptyList : t.noResults}</p>}
        {!savedPage && catalog.data.pages > 1 && <div className="row">
          <button disabled={number === 1} onClick={() => setNumber(number - 1)}>{t.previous}</button>
          <span>{number} / {catalog.data.pages}</span>
          <button disabled={number >= catalog.data.pages} onClick={() => setNumber(number + 1)}>{t.next}</button>
        </div>}
        {(catalog.data?.source === 'tmdb' || movies.some(movie => movie.source === 'tmdb')) && <details>
          <summary>{t.sources}</summary>
          <a href="https://www.themoviedb.org/"><img src="/tmdb.svg" alt="TMDB" width="100" /></a>
          <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
          <p>{t.availabilitySource} <a href="https://www.justwatch.com/">JustWatch</a></p>
        </details>}
      </>}
    </main>
    {selected && <MovieDialog movie={selected} country={country} onCountry={chooseCountry}
      watchlist={user ? watch : null} onClose={() => setSelected(null)} />}
    {editing && <ProfileDialog profile={profile} onClose={() => setEditing(false)}
      onSaved={() => { setEditing(false); accountChanged() }} />}
  </>
}

createRoot(document.getElementById('root')).render(<LocaleProvider><App /></LocaleProvider>)
