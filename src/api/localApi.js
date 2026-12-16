import { todayISO } from '../domain/dates.js'
import { isValidPlannerData } from '../domain/plannerData.js'
import { ApiError, conflictError, notFoundError } from './errors.js'
import { createId } from './ids.js'
import { request } from './request.js'
import { buildSeedData } from './seed.js'

export const STORAGE_KEY = 'study-planner/v1'

const damagedError = () => new ApiError('Your saved planner data is damaged and cannot be read.', { code: 'damaged' })

export function createLocalApi({ getStorage, seedUrl }) {
  function openStorage() {
    try {
      return getStorage()
    } catch {
      throw new ApiError('Your browser blocks saving data for this site. Allow site data in the browser settings.')
    }
  }

  function read() {
    const saved = openStorage().getItem(STORAGE_KEY)
    if (saved === null) return null
    let data
    try {
      data = JSON.parse(saved)
    } catch {
      throw damagedError()
    }
    if (!isValidPlannerData(data)) throw damagedError()
    return { subjects: data.subjects, assignments: data.assignments }
  }

  function write(data) {
    try {
      openStorage().setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      throw new ApiError('Your browser did not allow saving. Free some storage space and try again.')
    }
  }

  async function mutate(change) {
    const data = read() ?? { subjects: [], assignments: [] }
    const result = change(data)
    write(data)
    return result
  }

  return {
    async loadAll() {
      const saved = read()
      if (saved) return saved
      const data = buildSeedData(await request(seedUrl), todayISO())
      if (!isValidPlannerData(data)) throw new ApiError('The demo data could not be read.')
      write(data)
      return data
    },
    create: (collection, values) =>
      mutate((data) => {
        const item = { ...values, id: createId(), version: 1 }
        data[collection].push(item)
        return item
      }),
    update: (collection, id, values, expectedVersion) =>
      mutate((data) => {
        const index = data[collection].findIndex((item) => item.id === id)
        if (index === -1) throw notFoundError()
        const current = data[collection][index]
        if ((current.version ?? 0) !== expectedVersion) throw conflictError()
        data[collection][index] = { ...current, ...values, id, version: expectedVersion + 1 }
        return data[collection][index]
      }),
    remove: (collection, id) =>
      mutate((data) => {
        data[collection] = data[collection].filter((item) => item.id !== id)
        if (collection === 'subjects') {
          data.assignments = data.assignments.filter((assignment) => assignment.subjectId !== id)
        }
      }),
    exportSavedData: () => openStorage().getItem(STORAGE_KEY),
    async resetSavedData() {
      openStorage().removeItem(STORAGE_KEY)
    },
    subscribe(onChange) {
      const handleStorage = (event) => {
        if (event.key === STORAGE_KEY || event.key === null) onChange()
      }
      window.addEventListener('storage', handleStorage)
      return () => window.removeEventListener('storage', handleStorage)
    },
  }
}
