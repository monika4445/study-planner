import { describe, expect, it, vi } from 'vitest'
import { assignment, createMemoryStorage, jsonResponse, subject } from '../test/fixtures.js'
import { createLocalApi, STORAGE_KEY } from './localApi.js'

function seedResponse() {
  return jsonResponse({
    subjects: [subject()],
    assignments: [{ ...assignment(), deadline: undefined, dueInDays: 2 }],
  })
}

describe('createLocalApi', () => {
  it('loads demo data from the API on the first visit and saves it', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(seedResponse())
    const storage = createMemoryStorage()
    const data = await createLocalApi({ getStorage: () => storage, seedUrl: '/api/seed.json' }).loadAll()

    expect(fetch).toHaveBeenCalledWith('/api/seed.json', expect.objectContaining({ method: 'GET' }))
    expect(data.subjects).toHaveLength(1)
    expect(data.assignments[0].deadline).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(JSON.parse(storage.getItem(STORAGE_KEY))).toEqual(data)
  })

  it('uses saved data and does not call the API again', async () => {
    vi.spyOn(globalThis, 'fetch')
    const storage = createMemoryStorage({ subjects: [subject()], assignments: [] })
    await createLocalApi({ getStorage: () => storage, seedUrl: '/api/seed.json' }).loadAll()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('explains the problem when the API cannot be reached', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))
    const api = createLocalApi({ getStorage: () => createMemoryStorage(), seedUrl: '/api/seed.json' })
    await expect(api.loadAll()).rejects.toThrow('Cannot reach the server')
  })

  it('creates, updates and deletes records, and keeps the changes', async () => {
    const storage = createMemoryStorage({ subjects: [subject()], assignments: [] })
    const api = createLocalApi({ getStorage: () => storage, seedUrl: '/api/seed.json' })

    const created = await api.create('assignments', { ...assignment(), id: undefined })
    expect(created.id).toBeTruthy()

    await api.update('assignments', created.id, { ...created, title: 'Renamed' })
    expect((await api.loadAll()).assignments[0].title).toBe('Renamed')

    await api.remove('assignments', created.id)
    expect((await api.loadAll()).assignments).toEqual([])
  })

  it('deletes the assignments of a deleted subject', async () => {
    const storage = createMemoryStorage({
      subjects: [subject(), subject({ id: 'db', name: 'Databases' })],
      assignments: [assignment({ id: '1' }), assignment({ id: '2', subjectId: 'db' })],
    })
    const api = createLocalApi({ getStorage: () => storage, seedUrl: '/api/seed.json' })
    await api.remove('subjects', 'math')
    const data = await api.loadAll()
    expect(data.subjects.map((item) => item.id)).toEqual(['db'])
    expect(data.assignments.map((item) => item.id)).toEqual(['2'])
  })

  it.each([
    ['not JSON', '{oops'],
    ['the wrong shape', '{"subjects": {}}'],
  ])('reports saved data that is %s instead of crashing', async (_case, saved) => {
    const storage = createMemoryStorage()
    storage.setItem(STORAGE_KEY, saved)
    const api = createLocalApi({ getStorage: () => storage, seedUrl: '' })
    await expect(api.loadAll()).rejects.toThrow('damaged')
  })

  it('reports a browser that blocks storage instead of crashing', async () => {
    const api = createLocalApi({
      getStorage: () => {
        throw new DOMException('The operation is insecure.', 'SecurityError')
      },
      seedUrl: '',
    })
    await expect(api.loadAll()).rejects.toThrow('blocks saving data')
  })

  it('refuses to update a record that no longer exists', async () => {
    const storage = createMemoryStorage({ subjects: [], assignments: [] })
    const api = createLocalApi({ getStorage: () => storage, seedUrl: '' })
    await expect(api.update('subjects', 'missing', subject())).rejects.toThrow('no longer exists')
  })
})
