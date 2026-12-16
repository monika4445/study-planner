import { createLocalApi } from './localApi.js'
import { createRestApi } from './restApi.js'

export function createApi(env = import.meta.env) {
  if (env.VITE_API_URL) return createRestApi(env.VITE_API_URL.replace(/\/$/, ''))
  return createLocalApi({ getStorage: () => window.localStorage, seedUrl: `${env.BASE_URL}api/seed.json` })
}
