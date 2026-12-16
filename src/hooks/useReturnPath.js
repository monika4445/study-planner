import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export function useCurrentPath() {
  const location = useLocation()
  return `${location.pathname}${location.search}`
}

export function useReturnPath(fallback) {
  return useLocation().state?.from ?? fallback
}

function hasPreviousAppPage() {
  return (window.history.state?.idx ?? 0) > 0
}

export function useGoBack(fallback) {
  const navigate = useNavigate()
  return useCallback(
    () => (hasPreviousAppPage() ? navigate(-1) : navigate(fallback, { replace: true })),
    [navigate, fallback],
  )
}
