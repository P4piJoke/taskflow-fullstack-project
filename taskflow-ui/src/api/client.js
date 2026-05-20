import axios from 'axios'

// ── Axios instance ─────────────────────────────────────────────────────────
const client = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor — attach access token from memory ─────────────────
// Tokens live in Redux store (memory), never localStorage — XSS-safe
client.interceptors.request.use((config) => {
  const token = tokenStore.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Response interceptor — silent token refresh on 401 ────────────────────
// Mirrors what keycloak-js does with updateToken()
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)))
  failedQueue = []
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config

    // 401 and not the login endpoint and not already retried
    if (error.response?.status === 401
        && !original._retry
        && !original.url?.includes('/auth/login')) {

      if (isRefreshing) {
        // Queue concurrent requests while refresh is in-flight
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token) => {
              original.headers.Authorization = `Bearer ${token}`
              resolve(client(original))
            },
            reject,
          })
        })
      }

      original._retry = true
      isRefreshing = true

      try {
        const refreshToken = refreshTokenStore.get()
        if (!refreshToken) throw new Error('No refresh token')

        const { data } = await axios.post('/api/auth/refresh', { refreshToken })
        tokenStore.set(data.accessToken)
        refreshTokenStore.set(data.refreshToken) // rotation
        processQueue(null, data.accessToken)

        original.headers.Authorization = `Bearer ${data.accessToken}`
        return client(original)
      } catch (refreshError) {
        processQueue(refreshError, null)
        // Refresh failed — force logout
        tokenStore.clear()
        refreshTokenStore.clear()
        window.dispatchEvent(new CustomEvent('auth:logout'))
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

// ── In-memory token store ─────────────────────────────────────────────────
// Tokens are never written to localStorage or sessionStorage
export const tokenStore = {
  _token: null,
  get:   ()      => tokenStore._token,
  set:   (token) => { tokenStore._token = token },
  clear: ()      => { tokenStore._token = null },
}

export const refreshTokenStore = {
  _token: null,
  get:   ()      => refreshTokenStore._token,
  set:   (token) => { refreshTokenStore._token = token },
  clear: ()      => { refreshTokenStore._token = null },
}

export default client