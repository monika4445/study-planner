import { useState } from 'react'

export function useLeaveAfter(leave) {
  const [isLeaving, setIsLeaving] = useState(false)

  async function leaveAfter(task) {
    setIsLeaving(true)
    try {
      await task()
    } catch (error) {
      setIsLeaving(false)
      throw error
    }
    leave()
  }

  return { isLeaving, leaveAfter }
}
