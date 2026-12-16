export const initialPlannerState = { status: 'loading', error: null, subjects: [], assignments: [] }

function upsert(list, item) {
  return list.some((existing) => existing.id === item.id)
    ? list.map((existing) => (existing.id === item.id ? item : existing))
    : [...list, item]
}

export function plannerReducer(state, action) {
  switch (action.type) {
    case 'load-start':
      return { ...state, status: 'loading', error: null }
    case 'load-success':
      return { status: 'ready', error: null, ...action.data }
    case 'load-error':
      return { ...state, status: 'error', error: action.error }
    case 'saved':
      return { ...state, [action.collection]: upsert(state[action.collection], action.item) }
    case 'removed': {
      const next = { ...state, [action.collection]: state[action.collection].filter((item) => item.id !== action.id) }
      if (action.collection === 'subjects') {
        next.assignments = state.assignments.filter((assignment) => assignment.subjectId !== action.id)
      }
      return next
    }
    default:
      throw new Error(`Unknown action: ${action.type}`)
  }
}
