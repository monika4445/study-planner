import { createId } from './ids.js'
import { request } from './request.js'

export function createRestApi(baseUrl) {
  const url = (collection, id) => `${baseUrl}/${collection}${id ? `/${encodeURIComponent(id)}` : ''}`

  async function remove(collection, id) {
    const cascade = collection === 'subjects' ? '?_dependent=assignments' : ''
    await request(`${url(collection, id)}${cascade}`, { method: 'DELETE' })
  }

  return {
    async loadAll() {
      const [subjects, assignments] = await Promise.all([request(url('subjects')), request(url('assignments'))])
      return { subjects, assignments }
    },
    create: (collection, values) => request(url(collection), { method: 'POST', body: { ...values, id: createId() } }),
    update: (collection, id, values) => request(url(collection, id), { method: 'PUT', body: { ...values, id } }),
    remove,
  }
}
