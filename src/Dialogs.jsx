import { useEffect, useRef, useState } from 'react'
import { CountrySelect, Cover, RequestStatus } from './Catalog'
import { useLocale } from './i18n'
import { request, useResource } from './api'

function Dialog({ title, children, onClose }) {
  const { t } = useLocale()
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return <dialog ref={ref} aria-label={title} onCancel={onClose}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="dialog-inner">
      <button className="close" onClick={onClose} aria-label={t.close}>×</button>
      {children}
    </div>
  </dialog>
}

export function MovieDialog({ movie, country, onCountry, watchlist, onClose }) {
  const { t, lang } = useLocale()
  const detail = useResource('/api/movies/' + encodeURIComponent(movie.id) + '?country=' + country + '&lang=' + lang)
  const saved = watchlist.ids.includes(movie.id)
  return <Dialog title={movie.title} onClose={onClose}>
    <Cover className="detail-cover" movie={movie} />
    <div className="dialog-body">
      <p className="movie-meta">{movie.year} · {movie.genre}</p>
      <h2>{movie.title}</h2>
      <div className="detail-actions">
        <button className="action" aria-pressed={saved} onClick={() => watchlist.toggle(movie.id)}>
          {saved ? t.remove : t.add}
        </button>
        <CountrySelect country={country} onChange={onCountry} />
      </div>
      {detail.loading || detail.error ? <RequestStatus resource={detail} /> : <>
        <p>{detail.data.description}</p>
        <h3>{t.providers}</h3>
        {detail.data.offers.length ? <ul className="offers">
          {detail.data.offers.map(offer => <li key={offer.provider + ':' + offer.kind}>
            <span>{offer.provider}</span><span className="offer-kind">{t[offer.kind]}</span>
          </li>)}
        </ul> : <p className="muted">{t.noOffers}</p>}
        <small>{t.asOf} {new Date(detail.data.dataAsOf + 'T12:00:00Z').toLocaleDateString(lang, { timeZone: 'UTC' })}</small>
      </>}
    </div>
  </Dialog>
}

function ProfileForm({ profile, onSaved }) {
  const { t } = useLocale()
  const [name, setName] = useState(profile?.name || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (!name.trim() || busy) return
    setBusy(true)
    setError(false)
    try {
      await request('/api/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() }),
      })
      onSaved()
    } catch {
      setError(true)
      setBusy(false)
    }
  }

  return <form className="dialog-body profile-form" onSubmit={submit}>
      <h2>{t.me}</h2>
      <p className="muted">{t.profileHelp}</p>
      <label>{t.name}
        <input value={name} onChange={event => setName(event.target.value)}
          required maxLength={40} autoComplete="nickname" />
      </label>
      {error && <p role="alert">{t.saveFailed}</p>}
      <button className="action" type="submit" disabled={!name.trim() || busy}>
        {busy ? t.saving : t.save}
      </button>
  </form>
}

export function ProfileDialog({ profile, onSaved, onClose }) {
  const { t } = useLocale()
  return <Dialog title={t.me} onClose={onClose}>
    {profile.loading || profile.error
      ? <div className="dialog-body"><RequestStatus resource={profile} /></div>
      : <ProfileForm profile={profile.data} onSaved={onSaved} />}
  </Dialog>
}
