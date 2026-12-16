import { useEffect } from 'react'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Study Planner` : 'Study Planner'
  }, [title])
}
