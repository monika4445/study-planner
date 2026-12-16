import { useLocation } from 'react-router-dom'

export function useCurrentPath() {
  const location = useLocation()
  return `${location.pathname}${location.search}`
}

export function useReturnPath(fallback) {
  return useLocation().state?.from ?? fallback
}
