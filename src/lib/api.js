const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  let response

  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('Cannot reach the server. Start the Haat API and try again.', 0)
  }

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { message: text }
    }
  }

  if (!response.ok) {
    const unreachable = [502, 503, 504].includes(response.status)
    const message =
      data?.message ||
      (unreachable
        ? 'Cannot reach the server. Start the Haat API and try again.'
        : `Request failed (${response.status})`)
    throw new ApiError(message, response.status, data)
  }

  return data
}

export const api = {
  health: () => request('/health'),

  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: (signal) => request('/auth/me', { signal }),
  updateProfile: (payload) => request('/auth/me', { method: 'PATCH', body: payload }),
  forgotPassword: (payload) => request('/auth/forgot-password', { method: 'POST', body: payload }),
  resetPassword: (payload) => request('/auth/reset-password', { method: 'POST', body: payload }),

  products: (params = {}, signal) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''),
    )
    return request(`/products${query.toString() ? `?${query}` : ''}`, { signal })
  },
  product: (idOrSlug, signal) => request(`/products/${encodeURIComponent(idOrSlug)}`, { signal }),
  related: (idOrSlug, signal) => request(`/products/${encodeURIComponent(idOrSlug)}/related`, { signal }),
}
