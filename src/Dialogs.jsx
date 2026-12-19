import { useEffect, useRef, useState } from 'react'
import { CountrySelect, Cover, RequestStatus, WatchButton } from './Catalog'
import { useLocale } from './i18n'
import { request, useResource } from './api'

function Dialog({ title, children, onClose }) {
  const { t } = useLocale()
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    // Der Browser kümmert sich bei showModal um den Fokus und die Escape-Taste.
    dialog.showModal()
    return () => dialog.close()
  }, [])

  // Klicks im inneren div sollen den Dialog offen lassen.
  return <dialog ref={ref} aria-label={title} onCancel={onClose}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div>
      <button className="close" onClick={onClose} aria-label={t.close}>×</button>
      {children}
    </div>
  </dialog>
}

export function MovieDialog({ movie, country, onCountry, watchlist, onClose }) {
  const { t, lang } = useLocale()
  // Die Anbieter hole ich erst beim Öffnen. Ein Länderwechsel lädt sie gleich neu.
  const detail = useResource('/api/movies/' + encodeURIComponent(movie.id) + '?country=' + country + '&lang=' + lang)
  return <Dialog title={movie.title} onClose={onClose}>
    <Cover className="detail-cover" movie={movie} />
    <div>
      <p>{[movie.year, detail.data?.genre || movie.genre].filter(Boolean).join(' · ')}</p>
      <h2>{movie.title}</h2>
      <div className="row">
        <WatchButton movie={movie} watchlist={watchlist} />
        <CountrySelect country={country} onChange={onCountry} />
      </div>
      {watchlist?.failed && <p role="alert">{t.watchError}</p>}
      {detail.loading || detail.error ? <RequestStatus resource={detail} /> : <>
        <p>{detail.data.description}</p>
        <h3>{t.providers}</h3>
        {/* Aus dem Schlüssel rent wird je nach Sprache „Leihe“ oder „Rent“. */}
        {detail.data.offers.length ? <ul>
          {detail.data.offers.map(offer => <li key={offer.provider + ':' + offer.kind}>
            {offer.provider} · {t[offer.kind]}
          </li>)}
        </ul> : <p>{t.noOffers}</p>}
        <small>{movie.source === 'tmdb' ? <>{t.availabilitySource} <a href="https://www.justwatch.com/">JustWatch</a> · {t.updated}</> : t.asOf} {new Date(detail.data.dataAsOf + 'T12:00:00Z').toLocaleDateString(lang, { timeZone: 'UTC' })}</small>
      </>}
    </div>
  </Dialog>
}

// Anmelden, Registrieren und Umbenennen teilen sich das Formular.
function AccountForm({ user, onSaved }) {
  const { t } = useLocale()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const register = mode === 'register'

  async function send(action) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      if (action === 'logout') {
        await request('/api/auth/session', { method: 'DELETE' })
      } else {
        // Beim Umbenennen braucht das Backend nur den neuen Anzeigenamen.
        const data = user ? { name: name.trim() } : { email: email.trim(), password }
        if (register) data.name = name.trim()
        await request(user ? '/api/users/me' : '/api/auth/' + mode, {
          method: user ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
      }
      onSaved()
    } catch (failure) {
      // Die Übersetzung kommt beim Anzeigen, deshalb speichere ich hier nur den Fehlerschlüssel.
      setError(failure.status === 401 ? 'wrongLogin' : failure.status === 409 ? 'emailInUse' : 'accountError')
      setBusy(false)
    }
  }

  return <form className="profile-form" onSubmit={event => { event.preventDefault(); send('submit') }}>
    <h2>{user ? t.me : t[mode]}</h2>
    {user && <p>{user.email}</p>}
    {(user || register) && <label>{t.name}
      <input required maxLength={40} autoComplete="nickname" value={name} onChange={e => setName(e.target.value)} />
    </label>}
    {!user && <>
      <label>{t.email}
        <input required type="email" autoComplete="username" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} />
      </label>
      <label>{t.password}
        <input required type="password" autoComplete={register ? 'new-password' : 'current-password'}
          minLength={register ? 8 : 1} maxLength={128} value={password} onChange={e => setPassword(e.target.value)} />
      </label>
      {register && <small>{t.passwordHelp}</small>}
    </>}
    {error && <p role="alert">{t[error]}</p>}
    <div className="row">
      <button disabled={busy}>{busy ? t.working : user ? t.save : t[mode]}</button>
      {user ? <button type="button" disabled={busy} onClick={() => send('logout')}>{t.logout}</button>
        : <button type="button" disabled={busy} onClick={() => {
          setMode(register ? 'login' : 'register')
          setPassword('')
          setError('')
        }}>{register ? t.login : t.register}</button>}
    </div>
  </form>
}

export function ProfileDialog({ profile, onSaved, onClose }) {
  const { t } = useLocale()
  return <Dialog title={t.me} onClose={onClose}>
    {profile.loading || profile.error
      ? <div><RequestStatus resource={profile} /></div>
      : <AccountForm user={profile.data} onSaved={onSaved} />}
  </Dialog>
}
