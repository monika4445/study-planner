export class ApiError extends Error {
  constructor(message, { status, code } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export const MESSAGES = {
  notFound: 'This item was deleted in another tab or on another device.',
  conflict: 'This item was changed in another tab or on another device, so your change was not saved.',
}

export const notFoundError = () => new ApiError(MESSAGES.notFound, { code: 'not-found', status: 404 })
export const conflictError = () => new ApiError(MESSAGES.conflict, { code: 'conflict', status: 409 })
