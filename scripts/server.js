import { pathToFileURL } from 'node:url'
import jsonServer from 'json-server'

const EDITABLE = new Set(['subjects', 'assignments'])

// json-server pauses before every write, so the check and the write happen here together,
// in one step, or two saves sent at the same moment could both pass the check.
function saveOnlyCurrentVersion(router) {
  return (req, res, next) => {
    if (req.method !== 'PATCH' && req.method !== 'PUT') return next()
    const [, collection, rawId] = req.path.split('/')
    if (!EDITABLE.has(collection) || !rawId) return next()

    const record = router.db
      .get(collection)
      .find({ id: decodeURIComponent(rawId) })
      .value()
    if (!record) return res.status(404).json({ error: 'Not found' })

    const expected = req.get('If-Match')
    if (expected === undefined) return res.status(428).json({ error: 'Send the If-Match header with the version.' })
    const current = record.version ?? 0
    if (String(current) !== expected) return res.status(412).json({ error: 'The record has a newer version.' })

    const changes = req.method === 'PATCH' ? { ...record, ...req.body } : req.body
    const saved = router.db
      .get(collection)
      .find({ id: record.id })
      .assign({ ...changes, id: record.id, version: current + 1 })
      .write()
    return res.status(200).json(saved)
  }
}

export function createApiServer(dbFile) {
  const server = jsonServer.create()
  const router = jsonServer.router(dbFile)
  server.use(jsonServer.defaults({ logger: false }))
  server.use(jsonServer.bodyParser)
  server.use(saveOnlyCurrentVersion(router))
  server.use(router)
  return server
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3001)
  createApiServer('db.json').listen(port, () => {
    console.log(`Study Planner API is running on http://localhost:${port}`)
  })
}
