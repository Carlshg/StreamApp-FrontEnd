import { useEffect, useState } from 'react'

const key = 'streamapp.watchlist.v1'

function readIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(ids) ? [...new Set(ids.filter(id => typeof id === 'string'))] : []
  } catch {
    return []
  }
}

export function useWatchlist() {
  const [ids, setIds] = useState(readIds)
  const [warning, setWarning] = useState(false)

  useEffect(() => {
    function sync(event) {
      if (event.key === key || event.key === null) setIds(readIds())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function toggle(id) {
    const current = warning ? ids : readIds()
    const next = current.includes(id) ? current.filter(item => item !== id) : [...current, id]
    setIds(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setWarning(false)
    } catch {
      setWarning(true)
    }
  }

  return { ids, toggle, warning }
}
