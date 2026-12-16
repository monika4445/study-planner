import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

export function useFocusOnNavigate() {
  const { pathname } = useLocation()
  const containerRef = useRef(null)
  const previousPath = useRef(pathname)

  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    const container = containerRef.current
    const heading = container?.querySelector('h1')
    ;(heading ?? container)?.focus({ preventScroll: false })
  }, [pathname])

  return containerRef
}
