import { useId, useState } from 'react'
import { useLocale } from './i18n'

export function CountrySelect({ country, onChange }) {
  const { t, countries, countryName } = useLocale()
  const id = useId()
  // Ein Klick auf die Karte kann schon vor dem Laden der Länderliste ein neues Land setzen.
  const options = countries.includes(country) ? countries : [country, ...countries]
  return <div className="country-select">
    <label htmlFor={id}>{t.country}</label>
    <select id={id} value={country} onChange={event => onChange(event.target.value)}>
      {options.map(code =>
        <option key={code} value={code}>{countryName(code)}</option>)}
    </select>
  </div>
}

export function RequestStatus({ resource }) {
  const { t } = useLocale()
  // Bei 502 und 503 gibt es einen eigenen Hinweis zu den externen Filmdaten.
  if (resource.error) return <div role="alert">
    {[502, 503].includes(resource.error) ? t.upstreamError : t.error} <button type="button" onClick={resource.retry}>{t.retry}</button>
  </div>
  return <p role="status">{t.loading}</p>
}

export function Cover({ movie, className }) {
  const { t } = useLocale()
  const [missing, setMissing] = useState(false)
  // Der Platzhalter greift auch, wenn die Bildadresse da ist, aber das Laden fehlschlägt.
  return missing || !movie.posterUrl
    ? <span className={className}>{t.noCover}</span>
    : <img className={className} src={movie.posterUrl} alt=""
        loading="lazy" onError={() => setMissing(true)} />
}

export function WatchButton({ movie, watchlist }) {
  const { t } = useLocale()
  // Gäste bekommen keinen Merken-Button.
  if (!watchlist) return null
  const saved = watchlist.data?.some(item => item.id === movie.id)
  return <button type="button" disabled={!watchlist.data || watchlist.busy} aria-pressed={Boolean(saved)}
    aria-label={(saved ? t.remove : t.add) + ' · ' + movie.title} onClick={() => watchlist.toggle(movie.id)}>
    {saved ? t.unmark : t.mark}
  </button>
}

// Katalog und Watchlist öffnen beim Klick auf den Titel denselben Filmdialog.
export function MovieList({ movies, watchlist, onOpen }) {
  return <ul className="movies">
    {movies.map(movie => <li key={movie.id}>
      <Cover className="thumb" movie={movie} />
      <div className="summary">
        <button className="title" onClick={() => onOpen(movie)}>{movie.title}</button>
        <small>{[movie.year, movie.genre].filter(Boolean).join(' · ')}</small>
      </div>
      <WatchButton movie={movie} watchlist={watchlist} />
    </li>)}
  </ul>
}
