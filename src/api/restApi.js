import { isValidPlannerData } from '../domain/plannerData.js'
import { ApiError, conflictError, notFoundError } from './errors.js'
import { createId } from './ids.js'
import { request } from './request.js'

const isNotFound = (error) => error instanceof ApiError && error.status === 404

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
        const current = await request(url(collection, id))
        if ((current.version ?? 0) !== expectedVersion) throw conflictError()
        return await request(url(collection, id), {
          method: 'PATCH',
          body: { ...values, version: expectedVersion + 1 },
        })
      } catch (error) {
        throw isNotFound(error) ? notFoundError() : error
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
