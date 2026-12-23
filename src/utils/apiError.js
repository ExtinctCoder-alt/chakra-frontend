const MESSAGES = {
  403: 'You do not have permission to do this.',
  404: 'The server could not find that.'
}

export function getErrorMessage (status, overrides = {}) {
  const override = overrides[status] || overrides.default
  if (override) return override
  if (!status) return 'Could not reach the server. Check your connection and try again.'
  if (status >= 500) return 'The server ran into a problem. Try again in a moment.'
  return MESSAGES[status] || 'Something went wrong. Try again.'
}

export function toApiError (error) {
  const status = error?.response?.status
  return { status, message: getErrorMessage(status) }
}
