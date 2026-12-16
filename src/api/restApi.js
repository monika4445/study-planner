import { isValidPlannerData } from '../domain/plannerData.js'
import { ApiError, conflictError, notFoundError } from './errors.js'
import { createId } from './ids.js'
import { request } from './request.js'

const hasStatus = (error, ...statuses) => error instanceof ApiError && statuses.includes(error.status)
const isNotFound = (error) => hasStatus(error, 404)

async function ignoreNotFound(promise) {
  try {
    await promise
  } catch (error) {
    if (!isNotFound(error)) throw error
  }
}

export function createRestApi(baseUrl) {
  const url = (collection, id) => `${baseUrl}/${collection}${id ? `/${encodeURIComponent(id)}` : ''}`
  const remove = (collection, id, query = '') =>
    ignoreNotFound(request(`${url(collection, id)}${query}`, { method: 'DELETE' }))

  return {
    async loadAll() {
      const [subjects, assignments] = await Promise.all([request(url('subjects')), request(url('assignments'))])
      const data = { subjects, assignments }
      if (!isValidPlannerData(data)) throw new ApiError('The server sent data the app cannot use.')
      return data
    },
    create: (collection, values) =>
      request(url(collection), { method: 'POST', body: { ...values, id: createId(), version: 1 } }),
    async update(collection, id, values, expectedVersion) {
      try {
        return await request(url(collection, id), {
          method: 'PATCH',
          headers: { 'If-Match': String(expectedVersion) },
          body: values,
        })
      } catch (error) {
        if (isNotFound(error)) throw notFoundError()
        if (hasStatus(error, 409, 412)) throw conflictError()
        throw error
      }
    },
    async remove(collection, id) {
      if (collection !== 'subjects') return remove(collection, id)
      await remove('subjects', id, '?_dependent=assignments')
      const leftovers = await request(`${url('assignments')}?subjectId=${encodeURIComponent(id)}`)
      await Promise.all(leftovers.map((assignment) => remove('assignments', assignment.id)))
    },
  }
}
