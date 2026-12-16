import { describe, expect, it, vi } from 'vitest'
import { assignment, createMemoryStorage, jsonResponse, subject } from '../test/fixtures.js'
import { createLocalApi, STORAGE_KEY } from './localApi.js'

const { id: _id, ...assignmentValues } = assignment()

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

    const created = await api.create('assignments', assignmentValues)
    expect(created).toMatchObject({ id: expect.any(String), version: 1 })

    const updated = await api.update('assignments', created.id, { title: 'Renamed' }, 1)
    expect(updated).toMatchObject({ title: 'Renamed', deadline: created.deadline, version: 2 })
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
    await expect(api.update('subjects', 'missing', subject(), 0)).rejects.toMatchObject({ code: 'not-found' })
  })

  it('refuses an update based on an older version, so changes from another tab are not lost', async () => {
    const storage = createMemoryStorage({ subjects: [subject({ version: 3 })], assignments: [] })
    const api = createLocalApi({ getStorage: () => storage, seedUrl: '' })
    await expect(api.update('subjects', 'math', { name: 'Stale' }, 2)).rejects.toMatchObject({ code: 'conflict' })
    expect((await api.loadAll()).subjects[0].name).toBe('Calculus II')
  })

  it('treats records saved before versions existed as version 0', async () => {
    const storage = createMemoryStorage({ subjects: [subject()], assignments: [] })
    const api = createLocalApi({ getStorage: () => storage, seedUrl: '' })
    await expect(api.update('subjects', 'math', { name: 'New name' }, 0)).resolves.toMatchObject({ version: 1 })
  })

  it('reports one damaged record instead of crashing the app', async () => {
    const storage = createMemoryStorage({
      subjects: [],
      assignments: [{ id: 'x', subjectId: 's', title: 'No deadline', status: 'todo', priority: 'medium' }],
    })
    const api = createLocalApi({ getStorage: () => storage, seedUrl: '' })
    await expect(api.loadAll()).rejects.toMatchObject({ code: 'damaged' })
  })

  it('does not overwrite damaged data when saving', async () => {
    const storage = createMemoryStorage()
    storage.setItem(STORAGE_KEY, '{oops')
    const api = createLocalApi({ getStorage: () => storage, seedUrl: '' })
    await expect(api.create('subjects', subject())).rejects.toMatchObject({ code: 'damaged' })
    expect(storage.getItem(STORAGE_KEY)).toBe('{oops')
  })

  it('can export and then reset damaged data', async () => {
    const storage = createMemoryStorage()
    storage.setItem(STORAGE_KEY, '{oops')
    const api = createLocalApi({ getStorage: () => storage, seedUrl: '' })
    expect(api.exportSavedData()).toBe('{oops')
    await api.resetSavedData()
    expect(storage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('tells the app when another tab changes the saved data', () => {
    const api = createLocalApi({ getStorage: () => createMemoryStorage(), seedUrl: '' })
    const onChange = vi.fn()
    const unsubscribe = api.subscribe(onChange)
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }))
    window.dispatchEvent(new StorageEvent('storage', { key: 'something-else' }))
    unsubscribe()
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }))
    expect(onChange).toHaveBeenCalledTimes(1)
  })
})
