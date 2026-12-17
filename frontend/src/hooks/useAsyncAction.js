import { useCallback, useState } from 'react'

export function useAsyncAction() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = useCallback(async (fn) => {
    setLoading(true)
    setError('')
    try {
      const result = await fn()
      return { ok: true, data: result }
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.'
      setError(message)
      return { ok: false, message, status: err?.response?.status }
    } finally {
      setLoading(false)
    }
  }, [])

  return { loading, error, setError, run }
}

