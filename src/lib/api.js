const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')
const AUTH_TOKEN_KEY = 'haat-auth-token'

export function getStoredToken() {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setStoredToken(token) {
  try {
    if (token) window.localStorage.setItem(AUTH_TOKEN_KEY, token)
    else window.localStorage.removeItem(AUTH_TOKEN_KEY)
  } catch {
    /* ignore storage errors */
  }
}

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
    const headers = {}
    if (body) headers['Content-Type'] = 'application/json'
    const token = getStoredToken()
    if (token) headers.Authorization = `Bearer ${token}`

    response = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'include',
      headers: Object.keys(headers).length ? headers : undefined,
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

  signupSendOtp: (payload) => request('/auth/signup/send-otp', { method: 'POST', body: payload }),
  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: (signal) => request('/auth/me', { signal }),
  updateProfile: (payload) => request('/auth/me', { method: 'PATCH', body: payload }),
  forgotPassword: (payload) => request('/auth/forgot-password', { method: 'POST', body: payload }),
  resetPassword: (payload) => request('/auth/reset-password', { method: 'POST', body: payload }),
  smtpStatus: () => request('/auth/smtp-status'),
  sendOtp: (payload) => request('/auth/otp/send', { method: 'POST', body: payload }),
  verifyOtp: (payload) => request('/auth/otp/verify', { method: 'POST', body: payload }),

  createOrder: (payload) => request('/orders', { method: 'POST', body: payload }),
  orders: (signal) => request('/orders', { signal }),
  deliverOrder: (orderId) => request(`/orders/${encodeURIComponent(orderId)}/deliver`, { method: 'PATCH' }),
  returnOrderItem: (orderId, payload) =>
    request(`/orders/${encodeURIComponent(orderId)}/return`, { method: 'POST', body: payload }),

  products: (params = {}, signal) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''),
    )
    return request(`/products${query.toString() ? `?${query}` : ''}`, { signal })
  },
  product: (idOrSlug, signal) => request(`/products/${encodeURIComponent(idOrSlug)}`, { signal }),
  related: (idOrSlug, signal) => request(`/products/${encodeURIComponent(idOrSlug)}/related`, { signal }),
}
