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
      <p className="movie-meta">{[movie.year, detail.data?.genre || movie.genre].filter(Boolean).join(' · ')}</p>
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
        <small>{movie.source === 'tmdb' ? <>{t.availabilitySource} <a href="https://www.justwatch.com/">JustWatch</a> · {t.updated}</> : t.asOf} {new Date(detail.data.dataAsOf + 'T12:00:00Z').toLocaleDateString(lang, { timeZone: 'UTC' })}</small>
      </>}
    </div>
  </Dialog>
}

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
      setError(failure.status === 401 ? 'wrongLogin' : failure.status === 409 ? 'emailInUse' : 'accountError')
      setBusy(false)
    }
  }

  return <form className="dialog-body profile-form" onSubmit={event => { event.preventDefault(); send('submit') }}>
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
    <div className="account-actions">
      <button className="action" disabled={busy}>{busy ? t.working : user ? t.save : t[mode]}</button>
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
      ? <div className="dialog-body"><RequestStatus resource={profile} /></div>
      : <AccountForm user={profile.data} onSaved={onSaved} />}
  </Dialog>
}
