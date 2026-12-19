'use client'

import { useEffect, useState } from 'react'
import { CountrySelect, MovieList, RequestStatus } from './Catalog'
import { MovieDialog } from './Dialogs'
import { useGuide } from './AppShell'
import { useResource } from './api'
import { useLocale } from './i18n'

export function MovieGuide({ showWatchlist = false }) {
  const { lang, t } = useLocale()
  const { user, watch, country, setCountry, query, setQuery } = useGuide()
  // query ist der Text im Suchfeld, search der Begriff für die letzte gestartete Suche.
  const [search, setSearch] = useState(query)
  const [number, setNumber] = useState(1)
  const [selected, setSelected] = useState(null)
  const savedPage = showWatchlist && Boolean(user)
  const params = new URLSearchParams({ country, lang, q: search, page: number })
  // Auf der Watchlist spare ich mir die zusätzliche Anfrage für den Katalog.
  const catalog = useResource(savedPage ? null : '/api/catalog?' + params)
  const resource = savedPage ? watch : catalog
  const movies = savedPage ? watch.data : catalog.data?.movies

  useEffect(() => {
    // Erst nach einer kurzen Tipp-Pause suchen. Der nächste Buchstabe räumt den alten Timer weg.
    const timer = setTimeout(() => { setSearch(query.trim()); setNumber(1) }, 250)
    return () => clearTimeout(timer)
  }, [query])

  // Ein anderes Land kann weniger Ergebnisseiten haben, also wieder bei Seite 1 anfangen.
  function chooseCountry(code) { setCountry(code); setNumber(1) }

  return <>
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
        {/* Auch in der Watchlist können Filme von TMDB stehen. Die Anbieterangaben kommen von JustWatch. */}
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
  </>
}
