import { ApiError } from './errors.js'

export async function request(url, { method = 'GET', body, headers } = {}) {
  let response
  try {
    response = await fetch(url, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('Cannot reach the server. Check your internet connection and try again.')
  }
  if (!response.ok) {
    throw new ApiError(`The server could not complete the request (error ${response.status}). Please try again.`, {
      status: response.status,
    })
  }
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    throw new ApiError('The server sent an answer the app could not read. Please try again.')
  }
}
