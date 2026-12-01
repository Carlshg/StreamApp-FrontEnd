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

export function CountryMap({ country, onChange }) {
  const { t } = useLocale()
  return <div className="world" role="group" aria-label={t.map}>
    {countries.map(code =>
      <div key={code} className={'pin pin-' + code}>
        <button type="button" aria-label={t[code]} aria-pressed={country === code}
          onClick={() => onChange(code)}>{code}</button>
      </div>)}
  </div>
}

export function RequestStatus({ resource }) {
  const { t } = useLocale()
  if (resource.error) return <div className="notice" role="alert">
    {[502, 503].includes(resource.error) ? t.upstreamError : t.error} <button type="button" onClick={resource.retry}>{t.retry}</button>
  </div>
  return <p className="muted" role="status">{t.loading}</p>
}

export function Cover({ movie, className }) {
  const { t } = useLocale()
  const [missing, setMissing] = useState(false)
  return missing || !movie.posterUrl
    ? <span className={className + ' cover-empty'}>{t.noCover}</span>
    : <img className={className} src={movie.posterUrl} alt=""
        loading="lazy" onError={() => setMissing(true)} />
}

export function MovieGrid({ movies, watchlist, onOpen, compact = false }) {
  const { t } = useLocale()
  return <ul className={'movie-grid' + (compact ? ' compact' : '')}>
    {movies.map(movie => {
      const saved = watchlist.ids.includes(movie.id)
      return <li className="movie-card" key={movie.id}>
        <button className="movie-link" onClick={() => onOpen(movie)} aria-label={movie.title}
          aria-describedby={'meta-' + movie.id}>
          <Cover className="cover" movie={movie} />
          <span className="movie-title">{movie.title}</span>
          <span className="movie-meta" id={'meta-' + movie.id}>{[movie.year, movie.genre].filter(Boolean).join(' · ')}
            {!compact && (movie.providers.length > 0 || movie.source === 'demo') &&
              ' · ' + (movie.providers.join(', ') || t.noProviders)}
          </span>
        </button>
        <button className="save-icon" aria-pressed={saved}
          aria-label={(saved ? t.remove : t.add) + ' · ' + movie.title}
          title={saved ? t.remove : t.add}
          onClick={() => watchlist.toggle(movie.id)}>
          <span aria-hidden="true">{saved ? '✓' : '+'}</span>
        </button>
      </li>
    })}
  </ul>
}
