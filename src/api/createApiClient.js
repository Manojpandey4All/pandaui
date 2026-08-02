import axios from 'axios'

// ─── createApiClient ──────────────────────────────────────────────────────────
// An axios instance with the conventions the framework expects:
//   • bearer token from storage on every request
//   • responses unwrapped to the body (`res.data`), so callers see
//     { success, data, pagination?, combos? } rather than an Axios response
//   • errors normalised to a plain { message, code? } — never an Axios error
//   • one silent refresh + retry on 401, then sign-out
//
//   export const adminApi = createApiClient({ baseURL: '/api/admin' })
//
// Bring your own auth by passing `tokens` (any object with the same shape) or
// skip refresh entirely by omitting `refresh`.

export function createTokenStore({
  accessKey = 'mk_access',
  refreshKey = 'mk_refresh',
  extraKeys = [],
  storage = typeof localStorage !== 'undefined' ? localStorage : null,
} = {}) {
  const mem = new Map()
  const get = (k) => (storage ? storage.getItem(k) : mem.get(k) ?? null)
  const set = (k, v) => (storage ? storage.setItem(k, v) : mem.set(k, v))
  const del = (k) => (storage ? storage.removeItem(k) : mem.delete(k))
  return {
    get access() { return get(accessKey) },
    get refresh() { return get(refreshKey) },
    set(access, refresh) {
      if (access) set(accessKey, access)
      if (refresh) set(refreshKey, refresh)
    },
    clear() {
      [accessKey, refreshKey, ...extraKeys].forEach(del)
    },
  }
}

export function createApiClient({
  baseURL = '',
  timeout = 20000,
  tokens = createTokenStore(),
  // Set to null to disable the refresh-and-retry behaviour entirely.
  refresh = { url: null, buildBody: (t) => ({ refreshToken: t }), pick: (d) => d?.data ?? d },
  onUnauthorized = null,
  // Sent so the backend can render dates in the operator's zone. Set false to skip.
  sendTimezone = true,
  headers = {},
} = {}) {
  const instance = axios.create({ baseURL, timeout, headers })

  instance.interceptors.request.use((config) => {
    const token = tokens.access
    if (token) config.headers.Authorization = `Bearer ${token}`
    if (sendTimezone) {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
      if (tz) config.headers['X-Timezone'] = tz
    }
    return config
  })

  instance.interceptors.response.use(
    (res) => res.data,
    async (err) => {
      const original = err.config
      if (
        err.response?.status === 401 && original && !original._retried &&
        refresh?.url && tokens.refresh
      ) {
        original._retried = true
        try {
          const { data } = await axios.post(refresh.url, refresh.buildBody(tokens.refresh))
          const payload = refresh.pick(data)
          tokens.set(payload.accessToken, payload.refreshToken)
          original.headers.Authorization = `Bearer ${payload.accessToken}`
          return instance(original)
        } catch {
          tokens.clear()
          onUnauthorized?.()
          return Promise.reject({ message: 'Session expired. Please sign in again.' })
        }
      }
      if (err.response?.status === 401 && !refresh?.url) {
        tokens.clear()
        onUnauthorized?.()
      }
      // Backends following the { success:false, error:{ code, message } } shape
      // get their error surfaced verbatim — that is what toast.error() renders.
      if (err.response?.data?.error) return Promise.reject(err.response.data.error)
      if (err.code === 'ECONNABORTED') return Promise.reject({ message: 'Request timed out. Check your connection.' })
      return Promise.reject({ message: err.message || 'Network error' })
    },
  )

  return instance
}

// Multipart helper — lets the browser set the boundary, allows a longer timeout.
export const multipart = {
  headers: { 'Content-Type': 'multipart/form-data' },
  timeout: 120000,
  transformRequest: (d) => d,
}
