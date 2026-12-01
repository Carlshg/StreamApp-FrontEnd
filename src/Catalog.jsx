import { useId, useState } from 'react'
import { useLocale } from './i18n'

const countries = ['DE', 'AT', 'US']

export function CountrySelect({ country, onChange }) {
  const { t } = useLocale()
  const id = useId()
  return <div className="country-select">
    <label htmlFor={id}>{t.country}</label>
    <select id={id} value={country} onChange={event => onChange(event.target.value)}>
      {countries.map(code =>
        <option key={code} value={code}>{t[code]}</option>)}
    </select>
  </div>
}

export function RequestStatus({ resource }) {
  const { t } = useLocale()
  if (resource.error) return <div role="alert">
    {[502, 503].includes(resource.error) ? t.upstreamError : t.error} <button type="button" onClick={resource.retry}>{t.retry}</button>
  </div>
  return <p role="status">{t.loading}</p>
}

export function Cover({ movie, className }) {
  const { t } = useLocale()
  const [missing, setMissing] = useState(false)
  return missing || !movie.posterUrl
    ? <span className={className}>{t.noCover}</span>
    : <img className={className} src={movie.posterUrl} alt=""
        loading="lazy" onError={() => setMissing(true)} />
}

export function WatchButton({ movie, watchlist }) {
  const { t } = useLocale()
  if (!watchlist) return null
  const saved = watchlist.data?.some(item => item.id === movie.id)
  return <button type="button" disabled={!watchlist.data || watchlist.busy} aria-pressed={Boolean(saved)}
    aria-label={(saved ? t.remove : t.add) + ' · ' + movie.title} onClick={() => watchlist.toggle(movie.id)}>
    {saved ? t.unmark : t.mark}
  </button>
}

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
