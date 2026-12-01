import { useCallback, useEffect, useState } from 'react'

export function useAsync(load, dependencies = [], { immediate = true } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState(null)

  const execute = useCallback(async (...args) => {
    setLoading(true)
    setError(null)
    try {
      const value = await load(...args)
      setData(value)
      return value
    } catch (requestError) {
      setError(requestError)
      throw requestError
    } finally {
      setLoading(false)
    }
  }, dependencies) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (immediate) execute().catch(() => {})
  }, [execute, immediate])

  return { data, setData, loading, error, execute, refresh: execute }
}
