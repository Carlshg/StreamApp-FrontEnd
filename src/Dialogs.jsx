import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { CountrySelect, Cover, RequestStatus, WatchButton } from './Catalog'
import { useLocale } from './i18n'
import { request, useResource } from './api'
import Providers from './Providers'

// Die Länderumrisse und den Zoom erst laden, wenn der Film hier keinen Stream hat.
const AvailabilityMap = dynamic(() => import('./AvailabilityMap'), { ssr: false })

function Dialog({ title, children, onClose, className }) {
  const { t } = useLocale()
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    // Der Browser kümmert sich bei showModal um den Fokus und die Escape-Taste.
    dialog.showModal()
    return () => dialog.close()
  }, [])

  // Klicks im inneren div sollen den Dialog offen lassen.
  return <dialog ref={ref} className={className} aria-label={title} onCancel={onClose}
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
  const countries = detail.data?.onDemandCountries
  return <Dialog title={movie.title} onClose={onClose} className="movie-dialog">
    <div className="row">
      <Cover className="detail-cover" movie={movie} />
      <div className="summary">
        <h2>{movie.title}</h2>
        <small>{[movie.year, detail.data?.genre || movie.genre].filter(Boolean).join(' · ')}</small>
        <WatchButton movie={movie} watchlist={watchlist} />
      </div>
    </div>
    {watchlist?.failed && <p role="alert">{t.watchError}</p>}
    <p>{detail.data?.description || movie.description}</p>
    <div className="row">
      <h3>{t.providers}</h3>
      <CountrySelect country={country} onChange={onCountry} />
    </div>
    {detail.loading || detail.error ? <RequestStatus resource={detail} /> : <>
      <Providers movie={detail.data} country={country} />
      {/* Kauf und Leihe bleiben oben verlinkt. Die Karte zeigt nur Abo und kostenlose Streams. */}
      {countries && !countries.includes(country) && (countries.length
        ? <AvailabilityMap countries={countries} onCountry={onCountry} />
        : <p>{t.buyOnly}</p>)}
      <small>{movie.source === 'tmdb' ? <>{t.availabilitySource} <a href="https://www.justwatch.com/">JustWatch</a> · {t.updated}</> : t.asOf} {new Date(detail.data.dataAsOf + 'T12:00:00Z').toLocaleDateString(lang, { timeZone: 'UTC' })}</small>
    </>}
  </Dialog>
}

// Anmelden, Registrieren und Umbenennen teilen sich das Formular.
function AccountForm({ user, onSaved }) {
  const { t } = useLocale()
  // Ohne eingerichtete Auth0-Domain bietet das Backend nur den lokalen Login an.
  const providers = useResource(user ? null : '/api/auth/providers')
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
      let logoutUrl
      if (action === 'logout') {
        const result = await request('/api/auth/session', { method: 'DELETE' })
        logoutUrl = result?.logoutUrl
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
      // Vor der Weiterleitung auch die anderen Tabs über die abgemeldete Sitzung informieren.
      onSaved()
      if (logoutUrl) window.location.assign(logoutUrl)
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
    {/* Bei Auth0 wähle ich den Anbieter aus. Das Passwortfeld hier gehört zum lokalen Login. */}
    {providers.data?.auth0 && <button type="button" disabled={busy}
      onClick={() => window.location.assign(providers.data.auth0)}>{t.socialLogin}</button>}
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
