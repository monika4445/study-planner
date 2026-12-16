import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

export function useUrlFilters(defaults) {
  const [params, setParams] = useSearchParams()

  const filters = useMemo(
    () => Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => [key, params.get(key) ?? fallback])),
    [params, defaults],
  )

  const setFilter = useCallback(
    (key, value) =>
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          if (value === defaults[key]) next.delete(key)
          else next.set(key, value)
          return next
        },
        { replace: true },
      ),
    [setParams, defaults],
  )

  const resetFilters = useCallback(() => setParams({}, { replace: true }), [setParams])

  const isFiltered = Object.keys(defaults).some((key) => filters[key] !== defaults[key])

  return { filters, setFilter, resetFilters, isFiltered }
}
