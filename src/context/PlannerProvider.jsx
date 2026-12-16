import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import { withDone } from '../domain/assignments.js'
import { PlannerContext } from './plannerContext.js'
import { initialPlannerState, plannerReducer } from './plannerReducer.js'

export function PlannerProvider({ api, children }) {
  const [state, dispatch] = useReducer(plannerReducer, initialPlannerState)
  const latestLoad = useRef(0)
  const status = useRef(state.status)

  useEffect(() => {
    status.current = state.status
  }, [state.status])

  const fetchData = useCallback(
    async ({ quiet }) => {
      const loadId = ++latestLoad.current
      if (!quiet) dispatch({ type: 'load-start' })
      try {
        const data = await api.loadAll()
        if (loadId === latestLoad.current) dispatch({ type: 'load-success', data })
      } catch (error) {
        if (loadId === latestLoad.current && !quiet) dispatch({ type: 'load-error', error })
      }
    },
    [api],
  )

  const load = useCallback(() => fetchData({ quiet: false }), [fetchData])

  const refresh = useCallback(() => {
    if (status.current === 'ready') fetchData({ quiet: true })
  }, [fetchData])

  useEffect(() => {
    load()
    return () => {
      latestLoad.current += 1
    }
  }, [load])

  useEffect(() => {
    const refreshWhenVisible = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', refreshWhenVisible)
    const unsubscribe = api.subscribe?.(refresh)
    return () => {
      document.removeEventListener('visibilitychange', refreshWhenVisible)
      unsubscribe?.()
    }
  }, [api, refresh])

  const actions = useMemo(() => {
    const commit = (action) => {
      latestLoad.current += 1
      dispatch(action)
    }

    const save = (collection) => async (values, target) => {
      try {
        const item = target
          ? await api.update(collection, target.id, values, target.version ?? 0)
          : await api.create(collection, values)
        commit({ type: 'saved', collection, item })
        return item
      } catch (error) {
        if (error.code === 'not-found') commit({ type: 'removed', collection, id: target.id })
        if (error.code === 'conflict') refresh()
        throw error
      }
    }

    const remove = (collection) => async (id) => {
      await api.remove(collection, id)
      commit({ type: 'removed', collection, id })
    }

    const saveAssignment = save('assignments')

    return {
      saveSubject: save('subjects'),
      deleteSubject: remove('subjects'),
      saveAssignment,
      deleteAssignment: remove('assignments'),
      setAssignmentDone: ({ id, version, ...assignment }, done) =>
        saveAssignment(withDone(assignment, done), { id, version }),
      exportSavedData: api.exportSavedData,
      resetSavedData: api.resetSavedData
        ? async () => {
            await api.resetSavedData()
            await load()
          }
        : undefined,
    }
  }, [api, load, refresh])

  const lookups = useMemo(() => {
    const assignmentsBySubject = new Map(state.subjects.map((subject) => [subject.id, []]))
    for (const assignment of state.assignments) assignmentsBySubject.get(assignment.subjectId)?.push(assignment)
    return {
      subjectsById: new Map(state.subjects.map((subject) => [subject.id, subject])),
      assignmentsById: new Map(state.assignments.map((assignment) => [assignment.id, assignment])),
      assignmentsBySubject,
    }
  }, [state.subjects, state.assignments])

  const value = useMemo(() => ({ ...state, ...lookups, ...actions, reload: load }), [state, lookups, actions, load])

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
}
