import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CountryMap, CountrySelect, MovieGrid, RequestStatus } from './Catalog'
import { MovieDialog, ProfileDialog } from './Dialogs'
import { useResource } from './api'
import { useWatchlist } from './watchlist'
import { LocaleProvider, useLocale } from './i18n'
import './style.css'

const pages = { entdecken: 'discover', laender: 'regions', watchlist: 'watchlist' }
const titles = { entdecken: 'discoverTitle', laender: 'regionsTitle', watchlist: 'watchTitle' }
function currentPage() {
  const hash = window.location.hash.slice(1)
  return Object.hasOwn(pages, hash) ? hash : 'entdecken'
}

function App() {
  const { lang, t, changeLanguage } = useLocale()
  const [page, setPage] = useState(currentPage)
  const [country, setCountry] = useState('DE')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [number, setNumber] = useState(1)
  useEffect(() => {
    const timer = setTimeout(() => { setSearch(query.trim()); setNumber(1) }, 250)
    return () => clearTimeout(timer)
  }, [query])
  function chooseCountry(code) { setCountry(code); setNumber(1) }
  const [selected, setSelected] = useState(null)
  const [editing, setEditing] = useState(false)
  const watchlist = useWatchlist()
  const profile = useResource('/api/users/me')
  const isMap = page === 'laender'
  const params = new URLSearchParams({ country, lang })
  const url = isMap ? '/api/countries/' + country + '/movies?lang=' + lang
    : page === 'watchlist' ? '/api/movies?' + new URLSearchParams({ country, lang, ids: watchlist.ids.join(',') })
    : '/api/catalog?' + params + '&' + new URLSearchParams({ q: search, page: number })
  const catalog = useResource(url)

  useEffect(() => {
    function navigate() {
      setPage(currentPage())
      setNumber(1)
      setSelected(null)
      setEditing(false)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  const movies = page === 'watchlist' ? catalog.data : catalog.data?.movies

  return <>
    <header className="site-header"><div className="wrap header-inner">
      <a href="#entdecken" className="brand"><span className="film-mark" aria-hidden="true" />StreamApp</a>
      <nav aria-label={t.nav}>{Object.entries(pages).map(([key, label]) =>
        <a key={key} href={'#' + key} aria-current={page === key ? 'page' : undefined}>
          {t[label]}{key === 'watchlist' && watchlist.ids.length > 0 &&
            <span className="badge">{watchlist.ids.length}</span>}
        </a>)}</nav>
      <select className="language" aria-label={t.lang} value={lang} onChange={event => changeLanguage(event.target.value)}>
        <option value="de" lang="de">Deutsch</option><option value="en" lang="en">English</option>
      </select>
      <button className="profile-link" onClick={() => setEditing(true)}>
        <span className="user-icon" aria-hidden="true" />{profile.data?.name || t.login}
      </button>
    </div></header>

    <main className="wrap">
      <div className="heading"><h1>{t[titles[page]]}</h1>
        <CountrySelect country={country} onChange={chooseCountry} />
      </div>
      {page === 'entdecken' && <label className="search">
        <span className="search-icon" aria-hidden="true" />
        <input type="search" maxLength={200} aria-label={t.search} placeholder={t.search} value={query}
          onChange={event => setQuery(event.target.value)} />
      </label>}
      {isMap && <CountryMap country={country} onChange={chooseCountry} />}
      {page === 'watchlist' && <p className="muted watch-hint">{t.watchHint}</p>}
      {watchlist.warning && <p role="status">{t.storageWarning}</p>}
      {catalog.loading || catalog.error ? <RequestStatus resource={catalog} /> : <>
        {isMap ? <h2 className="country-heading">{t[country]}</h2> :
          <p className="result-count" role="status">{movies.length} {movies.length === 1 ? t.film : t.films}
            {catalog.data.source === 'demo' && ' · ' + t.demoLabel}</p>}
        {movies.length > 0 ? <MovieGrid movies={movies} watchlist={watchlist} onOpen={setSelected} compact={isMap} />
          : <div className="empty">
              <h2>{isMap ? t.noData : page === 'watchlist' ? t.emptyList : t.noResults}</h2>
              {page === 'watchlist' && <><p>{t.emptyHelp}</p><a href="#entdecken">{t.discoverTitle}</a></>}
              {page === 'entdecken' && <button className="action" onClick={() => setQuery('')}>{t.reset}</button>}
            </div>}
        {page === 'entdecken' && catalog.data.pages > 1 && <div className="pagination">
          <button disabled={number <= 1} onClick={() => setNumber(number - 1)}>{t.previous}</button>
          <span>{number} / {catalog.data.pages}</span>
          <button disabled={number >= catalog.data.pages} onClick={() => setNumber(number + 1)}>{t.next}</button>
        </div>}
        {catalog.data.source === 'tmdb' && <details className="credits">
          <summary>{t.sources}</summary>
          <a href="https://www.themoviedb.org/"><img src="/tmdb.svg" alt="TMDB" width="100" /></a>
          <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
          <p>{t.availabilitySource} <a href="https://www.justwatch.com/">JustWatch</a></p>
        </details>}
        {isMap && catalog.data.total != null &&
          <p className="preview-count">{catalog.data.total} {catalog.data.total === 1 ? t.countOne : t.countMany}</p>}
      </>}
    </main>
    {selected && <MovieDialog movie={selected} country={country} onCountry={chooseCountry} watchlist={watchlist}
      onClose={() => setSelected(null)} />}
    {editing && <ProfileDialog profile={profile} onClose={() => setEditing(false)}
      onSaved={() => { profile.retry(); setEditing(false) }} />}
  </>
}

createRoot(document.getElementById('root')).render(<LocaleProvider><App /></LocaleProvider>)
