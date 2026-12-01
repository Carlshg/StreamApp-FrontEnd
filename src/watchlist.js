import { useEffect, useState } from 'react'
import { request, useResource } from './api'

export function useWatchlist(user, country, lang, refreshSession) {
  const params = new URLSearchParams({ country, lang })
  const list = useResource(user ? '/api/watchlist?' + params : null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (list.error === 401) refreshSession()
  }, [list.error, refreshSession])

  async function toggle(id) {
    if (!user || !list.data || busy) return
    const saved = list.data.some(movie => movie.id === id)
    setBusy(true)
    setFailed(false)
    try {
      await request('/api/watchlist/' + encodeURIComponent(id), { method: saved ? 'DELETE' : 'PUT' })
      list.retry()
    } catch (error) {
      if (error.status === 401) refreshSession()
      else setFailed(true)
    } finally { setBusy(false) }
  }

  return { ...list, busy, failed, toggle }
}
