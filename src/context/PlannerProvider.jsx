import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import { PlannerContext } from './plannerContext.js'
import { withDone } from '../domain/assignments.js'
import { initialPlannerState, plannerReducer } from './plannerReducer.js'

export function PlannerProvider({ api, children }) {
  const [state, dispatch] = useReducer(plannerReducer, initialPlannerState)

  const latestLoad = useRef(0)

  const load = useCallback(async () => {
    const loadId = ++latestLoad.current
    dispatch({ type: 'load-start' })
    try {
      const data = await api.loadAll()
      if (loadId === latestLoad.current) dispatch({ type: 'load-success', data })
    } catch (error) {
      if (loadId === latestLoad.current) dispatch({ type: 'load-error', error })
    }
  }, [api])

  useEffect(() => {
    load()
    return () => {
      latestLoad.current += 1
    }
  }, [load])

  const actions = useMemo(() => {
    const save = (collection) => async (values, id) => {
      const item = id ? await api.update(collection, id, values) : await api.create(collection, values)
      dispatch({ type: 'saved', collection, item })
      return item
    }
    const remove = (collection) => async (id) => {
      await api.remove(collection, id)
      dispatch({ type: 'removed', collection, id })
    }
    const saveAssignment = save('assignments')
    return {
      saveSubject: save('subjects'),
      deleteSubject: remove('subjects'),
      saveAssignment,
      deleteAssignment: remove('assignments'),
      setAssignmentDone: ({ id, ...assignment }, done) => saveAssignment(withDone(assignment, done), id),
    }
  }, [api])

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
