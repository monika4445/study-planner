import { ApiError } from './errors.js'

export async function request(url, { method = 'GET', body } = {}) {
  let response
  try {
    response = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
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
  return response.status === 204 ? null : response.json()
}
