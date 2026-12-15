import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'
import AuthContext from './auth-context.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    api
      .me(controller.signal)
      .then(({ user: current }) => {
        if (active) setUser(current ?? null)
      })
      .catch(() => {
        /* not signed in */
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [])

  const login = useCallback(async (payload) => {
    const { user: current } = await api.login(payload)
    setUser(current)
    return current
  }, [])

  const signup = useCallback(async (payload) => {
    const { user: current } = await api.signup(payload)
    setUser(current)
    return current
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } finally {
      setUser(null)
    }
  }, [])

  const forgotPassword = useCallback((payload) => api.forgotPassword(payload), [])
  const resetPassword = useCallback((payload) => api.resetPassword(payload), [])

  const value = useMemo(
    () => ({ user, loading, login, signup, logout, forgotPassword, resetPassword }),
    [user, loading, login, signup, logout, forgotPassword, resetPassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
