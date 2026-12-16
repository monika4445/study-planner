// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createRestApi } from '../src/api/restApi.js'
import { assignment, subject } from '../src/test/fixtures.js'
import { createApiServer } from './server.js'

let folder
let listener
let api

beforeAll(async () => {
  folder = mkdtempSync(join(tmpdir(), 'study-planner-'))
  const dbFile = join(folder, 'db.json')
  writeFileSync(
    dbFile,
    JSON.stringify({ subjects: [subject()], assignments: [assignment({ id: 'a1' }), assignment({ id: 'a2' })] }),
  )
  listener = await new Promise((resolve) => {
    const server = createApiServer(dbFile).listen(0, () => resolve(server))
  })
  api = createRestApi(`http://localhost:${listener.address().port}`)
})

afterAll(() => {
  listener.close()
  rmSync(folder, { recursive: true, force: true })
})

describe('REST API with the included server', () => {
  it('loads valid data', async () => {
    const data = await api.loadAll()
    expect(data.subjects).toHaveLength(1)
    expect(data.assignments).toHaveLength(2)
  })

  it('saves an edit, keeps the other fields and raises the version', async () => {
    const updated = await api.update('assignments', 'a1', { title: 'Renamed' }, 0)
    expect(updated).toMatchObject({ id: 'a1', title: 'Renamed', deadline: '2026-12-20', version: 1 })
  })

  it('refuses an edit based on an older version and keeps the newer data', async () => {
    await expect(api.update('assignments', 'a1', { title: 'Stale' }, 0)).rejects.toMatchObject({ code: 'conflict' })
    const data = await api.loadAll()
    expect(data.assignments.find((item) => item.id === 'a1').title).toBe('Renamed')
  })

  it('lets only one of two saves at the same moment win', async () => {
    const results = await Promise.allSettled([
      api.update('assignments', 'a2', { title: 'First' }, 0),
      api.update('assignments', 'a2', { title: 'Second' }, 0),
    ])
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1)
    expect(results.find((result) => result.status === 'rejected').reason.code).toBe('conflict')
  })

  it('reports an edit of something deleted', async () => {
    await expect(api.update('assignments', 'missing', { title: 'X' }, 0)).rejects.toMatchObject({ code: 'not-found' })
  })

  it('deletes a subject together with its assignments', async () => {
    await api.remove('subjects', 'math')
    expect(await api.loadAll()).toEqual({ subjects: [], assignments: [] })
  })
})
