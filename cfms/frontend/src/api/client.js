import axios from 'axios'

// Use /api/v1 in dev (Vite proxy) to avoid CORS; full URL for production builds
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1'

let authToken = null

export const setAuthToken = (token) => {
  authToken = token
}

const client = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

client.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`
  }
  return config
})

client.interceptors.response.use(
  (res) => res,
  (error) => {
    let message = error.response?.data?.detail || error.message || 'Request failed'
    if (!error.response && error.message === 'Network Error') {
      const isLocal = API_BASE.startsWith('/') || API_BASE.includes('localhost')
      message = isLocal
        ? 'Cannot reach the API server. Make sure the backend is running on port 8000.'
        : `Cannot reach the API server at ${API_BASE}. Check VITE_API_BASE_URL on Vercel and that Render backend is running.`
    }
    return Promise.reject(
      typeof message === 'object' ? { ...error, parsed: message } : { ...error, parsed: message }
    )
  }
)

export default client
