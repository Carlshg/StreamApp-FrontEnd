import { useCallback, useEffect, useState } from 'react'

export async function request(url, options = {}) {
  const response = await fetch(url, options)
  // fetch liefert auch bei HTTP-Fehlern eine Antwort. Den Status braucht z. B. das Loginformular.
  if (!response.ok) {
    const error = new Error('HTTP ' + response.status)
    error.status = response.status
    throw error
  }
  // Bei 204 gibt es keinen JSON-Text zum Einlesen.
  return response.status === 204 ? null : response.json()
}

export function useResource(url) {
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    // Eine leere URL pausiert die Abfrage, etwa für die Watchlist eines Gasts.
    if (!url) return
    const controller = new AbortController()
    request(url, { signal: controller.signal }).then(
      data => setResult({ url, attempt, data }),
      error => {
        if (!controller.signal.aborted) setResult({ url, attempt, error: error.status || true })
      },
    )
    // Wenn sich die Suche ändert, kann die alte Anfrage weg.
    return () => controller.abort()
  }, [url, attempt])

  // Nur das Ergebnis der aktuellen URL und des letzten Versuchs anzeigen.
  const current = result?.url === url && result.attempt === attempt ? result : null
  const retry = useCallback(() => setAttempt(n => n + 1), [])
  return { ...current, loading: Boolean(url && !current), retry }
}
