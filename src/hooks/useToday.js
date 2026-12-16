import { useEffect, useState } from 'react'
import { todayISO } from '../domain/dates.js'

function msUntilTomorrow() {
  const now = new Date()
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return tomorrow - now + 1000
}

export function useToday() {
  const [today, setToday] = useState(todayISO)

  useEffect(() => {
    const timer = setTimeout(() => setToday(todayISO()), msUntilTomorrow())
    return () => clearTimeout(timer)
  }, [today])

  return today
}
