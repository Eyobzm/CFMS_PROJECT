import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { setAuthToken } from '@/api/client'
import { getMe } from '@/api/auth'

const STORAGE_KEY = 'cfms_auth'

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { token: null, user: null }
    const parsed = JSON.parse(raw)
    return { token: parsed.token || null, user: parsed.user || null }
  } catch {
    return { token: null, user: null }
  }
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const stored = loadStored()
  const [token, setToken] = useState(stored.token)
  const [user, setUser] = useState(stored.user)

  useEffect(() => {
    if (token) setAuthToken(token)
  }, [token])

  useEffect(() => {
    if (!token) return
    getMe()
      .then((res) => {
        setUser(res.data)
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
          try {
            const parsed = JSON.parse(raw)
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...parsed, user: res.data }))
          } catch { /* ignore */ }
        }
      })
      .catch(() => {})
  }, [token])

  const login = (accessToken, userData, remember = true) => {
    setToken(accessToken)
    setUser(userData)
    setAuthToken(accessToken)
    if (remember) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: accessToken, user: userData }))
    }
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    setAuthToken(null)
    localStorage.removeItem(STORAGE_KEY)
  }

  const refreshUser = useCallback(async () => {
    if (!token) return
    try {
      const res = await getMe()
      setUser(res.data)
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...parsed, user: res.data }))
      }
    } catch { /* ignore */ }
  }, [token])

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: !!token,
      login,
      logout,
      refreshUser,
    }),
    [token, user, refreshUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
