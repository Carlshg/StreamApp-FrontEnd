import { useEffect, useState } from 'react'

export async function request(url, options = {}) {
  const response = await fetch(url, options)
  if (!response.ok) {
    const error = new Error('HTTP ' + response.status)
    error.status = response.status
    throw error
  }
  return response.status === 204 ? null : response.json()
}

export function useResource(url) {
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    request(url, { signal: controller.signal }).then(
      data => setResult({ url, attempt, data }),
      error => {
        if (!controller.signal.aborted) setResult({ url, attempt, error: error.status || true })
      },
    )
    return () => controller.abort()
  }, [url, attempt])

  const current = result?.url === url && result.attempt === attempt ? result : null
  return { ...current, loading: !current, retry: () => setAttempt(n => n + 1) }
}
