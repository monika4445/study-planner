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

  it('deletes a subject and its assignments in one request', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respond({}))
    await api.remove('subjects', 'math')
    expect(fetch.mock.calls.map(([url, options]) => `${options.method} ${url}`)).toEqual([
      'DELETE http://localhost:3001/subjects/math?_dependent=assignments',
    ])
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
