import { useState } from 'react'

export function useEditSession(record) {
  const [session, setSession] = useState({ id: record?.id, version: record?.version ?? 0, round: 0, conflict: false })

  if (session.id !== record?.id) {
    setSession({ id: record?.id, version: record?.version ?? 0, round: 0, conflict: false })
  }

  return {
    target: record ? { id: record.id, version: session.version } : undefined,
    formKey: `${record?.id ?? 'new'}-${session.round}`,
    hasConflict: session.conflict,
    async runSave(task) {
      try {
        await task()
        return true
      } catch (error) {
        if (error.code !== 'conflict') throw error
        setSession((current) => ({ ...current, conflict: true }))
        return false
      }
    },
    loadLatest: () =>
      setSession((current) => ({
        ...current,
        version: record?.version ?? 0,
        round: current.round + 1,
        conflict: false,
      })),
  }
}
