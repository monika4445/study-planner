export const TODAY = '2026-12-16'

export function subject(overrides = {}) {
  return { id: 'math', name: 'Calculus II', teacher: 'M. Petrosyan', credits: 5, color: '#0f766e', ...overrides }
}

export function assignment(overrides = {}) {
  return {
    id: 'a1',
    subjectId: 'math',
    title: 'Problem set',
    deadline: '2026-12-20',
    status: 'todo',
    priority: 'medium',
    estimatedHours: null,
    notes: '',
    ...overrides,
  }
}

export function createMemoryStorage(data) {
  const items = new Map(data ? [['study-planner/v1', JSON.stringify(data)]] : [])
  return {
    getItem: (key) => (items.has(key) ? items.get(key) : null),
    setItem: (key, value) => items.set(key, String(value)),
    removeItem: (key) => items.delete(key),
  }
}

export function jsonResponse(body, status = 200) {
  return { ok: status < 400, status, text: async () => (body === undefined ? '' : JSON.stringify(body)) }
}
