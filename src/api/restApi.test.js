import { describe, expect, it, vi } from 'vitest'
import { assignment, jsonResponse as respond, subject } from '../test/fixtures.js'
import { createRestApi } from './restApi.js'

describe('createRestApi', () => {
  const api = createRestApi('http://localhost:3001')

  it('loads subjects and assignments with GET requests', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) =>
      respond(url.endsWith('/subjects') ? [subject()] : [assignment()]),
    )
    const data = await api.loadAll()
    expect(data).toEqual({ subjects: [subject()], assignments: [assignment()] })
  })

  it('sends a new record with POST and an id', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, options) => respond(JSON.parse(options.body), 201))
    const created = await api.create('subjects', { name: 'Databases' })
    expect(fetch).toHaveBeenCalledWith('http://localhost:3001/subjects', expect.objectContaining({ method: 'POST' }))
    expect(created).toMatchObject({ name: 'Databases', id: expect.any(String) })
  })

  const calls = () => fetch.mock.calls.map(([url, options]) => `${options.method} ${url}`)

  it('deletes a subject with its assignments, then removes any the server left behind', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, options) =>
      respond(options.method === 'GET' ? [assignment({ id: 'left' })] : {}),
    )
    await api.remove('subjects', 'math')
    expect(calls()).toEqual([
      'DELETE http://localhost:3001/subjects/math?_dependent=assignments',
      'GET http://localhost:3001/assignments?subjectId=math',
      'DELETE http://localhost:3001/assignments/left',
    ])
  })

  it('treats deleting something already deleted as done', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respond({}, 404))
    await expect(api.remove('assignments', 'a1')).resolves.toBeUndefined()
  })

  it('updates only when the version still matches, and sends the changed fields', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, options) =>
      options.method === 'GET'
        ? respond(subject({ version: 2 }))
        : respond({ ...subject(), ...JSON.parse(options.body) }),
    )
    const updated = await api.update('subjects', 'math', { name: 'Databases' }, 2)
    expect(calls()).toEqual(['GET http://localhost:3001/subjects/math', 'PATCH http://localhost:3001/subjects/math'])
    expect(updated).toMatchObject({ name: 'Databases', version: 3 })
  })

  it('refuses an update based on an older version', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respond(subject({ version: 5 })))
    await expect(api.update('subjects', 'math', { name: 'Old' }, 4)).rejects.toMatchObject({ code: 'conflict' })
    expect(calls()).toEqual(['GET http://localhost:3001/subjects/math'])
  })

  it('explains that an item was deleted elsewhere', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respond({}, 404))
    await expect(api.update('subjects', 'math', {}, 1)).rejects.toMatchObject({ code: 'not-found' })
  })

  it('refuses data with the wrong shape instead of crashing the app', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respond({}))
    await expect(api.loadAll()).rejects.toThrow('cannot use')
  })

  it('deletes an assignment on its own', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respond(undefined, 204))
    await expect(api.remove('assignments', 'a 1')).resolves.toBeUndefined()
    expect(fetch).toHaveBeenCalledWith('http://localhost:3001/assignments/a%201', expect.anything())
  })

  it('accepts a success answer with an empty body', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respond(undefined, 200))
    await expect(api.remove('assignments', 'a1')).resolves.toBeUndefined()
  })

  it('turns an unreadable answer into a readable message', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 200, text: async () => '<html>' })
    await expect(api.loadAll()).rejects.toThrow('could not read')
  })

  it('turns a server error into a readable message', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respond({}, 500))
    await expect(api.loadAll()).rejects.toThrow('error 500')
  })
})
