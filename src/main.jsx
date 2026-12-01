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
  const [selected, setSelected] = useState(null)
  const [editing, setEditing] = useState(false)
  const watchlist = useWatchlist()
  const profile = useResource('/api/users/me')
  const isMap = page === 'laender'
  const url = isMap ? '/api/countries/' + country + '/movies?lang=' + lang
    : '/api/movies?' + new URLSearchParams({ q: page === 'entdecken' ? query.trim() : '', country, lang })
  const catalog = useResource(url)

  useEffect(() => {
    function navigate() {
      setPage(currentPage())
      setSelected(null)
      setEditing(false)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  const movies = isMap ? catalog.data?.movies
    : page === 'watchlist' ? catalog.data?.filter(movie => watchlist.ids.includes(movie.id)) : catalog.data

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
        <span className="user-icon" aria-hidden="true" />{profile.data?.name || t.profile}
      </button>
    </div></header>

    <main className="wrap">
      <div className="heading"><h1>{t[titles[page]]}</h1>
        <CountrySelect country={country} onChange={setCountry} />
      </div>
      {page === 'entdecken' && <label className="search">
        <span className="search-icon" aria-hidden="true" />
        <input type="search" aria-label={t.search} placeholder={t.search} value={query}
          onChange={event => setQuery(event.target.value)} />
      </label>}
      {isMap && <CountryMap country={country} onChange={setCountry} />}
      {page === 'watchlist' && <p className="muted watch-hint">{t.watchHint}</p>}
      {watchlist.warning && <p role="status">{t.storageWarning}</p>}
      {catalog.loading || catalog.error ? <RequestStatus resource={catalog} /> : <>
        {isMap ? <h2 className="country-heading">{t[country]}</h2> :
          <p className="result-count" role="status">{movies.length} {movies.length === 1 ? t.film : t.films}</p>}
        {movies.length > 0 ? <MovieGrid movies={movies} watchlist={watchlist} onOpen={setSelected} compact={isMap} />
          : <div className="empty">
              <h2>{isMap ? t.noData : page === 'watchlist' ? t.emptyList : t.noResults}</h2>
              {page === 'watchlist' && <><p>{t.emptyHelp}</p><a href="#entdecken">{t.discoverTitle}</a></>}
              {page === 'entdecken' && <button className="action" onClick={() => setQuery('')}>{t.reset}</button>}
            </div>}
        {isMap && catalog.data.total != null &&
          <p className="preview-count">{catalog.data.total} {catalog.data.total === 1 ? t.countOne : t.countMany}</p>}
      </>}
    </main>
    <footer className="wrap"><span>StreamApp</span>{t.demo}</footer>
    {selected && <MovieDialog movie={selected} country={country} onCountry={setCountry} watchlist={watchlist}
      onClose={() => setSelected(null)} />}
    {editing && <ProfileDialog profile={profile} onClose={() => setEditing(false)}
      onSaved={() => { profile.retry(); setEditing(false) }} />}
  </>
}

createRoot(document.getElementById('root')).render(<LocaleProvider><App /></LocaleProvider>)
