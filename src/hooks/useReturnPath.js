import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export function useCurrentPath() {
  const location = useLocation()
  return `${location.pathname}${location.search}`
}

export function useReturnPath(fallback) {
  return useLocation().state?.from ?? fallback
}

export function useGoBack(fallback) {
  const navigate = useNavigate()
  const location = useLocation()
  const cameFromApp = location.key !== 'default'
  return useCallback(
    () => (cameFromApp ? navigate(-1) : navigate(fallback, { replace: true })),
    [cameFromApp, navigate, fallback],
  )
}
