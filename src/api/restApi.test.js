import { describe, expect, it, vi } from 'vitest'
import { assignment, subject } from '../test/fixtures.js'
import { createRestApi } from './restApi.js'

function respond(body, status = 200) {
  return { ok: status < 400, status, json: async () => body }
}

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

  it('deletes the assignments of a subject before the subject', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) =>
      respond(url.includes('?subjectId=') ? [assignment({ id: 'a1' })] : {}),
    )
    await api.remove('subjects', 'math')
    expect(fetch.mock.calls.map(([url, options]) => `${options.method} ${url}`)).toEqual([
      'GET http://localhost:3001/assignments?subjectId=math',
      'DELETE http://localhost:3001/assignments/a1',
      'DELETE http://localhost:3001/subjects/math',
    ])
  })

  it('turns a server error into a readable message', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respond({}, 500))
    await expect(api.loadAll()).rejects.toThrow('error 500')
  })
})
