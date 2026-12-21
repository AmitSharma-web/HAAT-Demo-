import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, setStoredToken } from '../lib/api.js'
import AuthContext from './auth-context.js'

const AUTH_USER_KEY = 'haat-auth-user'

function readStoredUser() {
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && parsed.id ? parsed : null
  } catch {
    return null
  }
}

function writeStoredUser(user) {
  try {
    if (user) window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
    else window.localStorage.removeItem(AUTH_USER_KEY)
  } catch {
    /* ignore storage errors */
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [loading, setLoading] = useState(() => readStoredUser() === null)
  const [pendingVerification, setPendingVerification] = useState(null)

  const persistSession = useCallback((nextUser, token) => {
    setUser(nextUser ?? null)
    writeStoredUser(nextUser ?? null)
    if (token !== undefined) {
      setStoredToken(token || '')
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    api
      .me(controller.signal)
      .then(({ user: current }) => {
        if (!active) return
        if (current) {
          setUser(current)
          writeStoredUser(current)
        }
      })
      .catch((error) => {
        if (!active) return
        if (error?.status === 401) {
          setUser(null)
          writeStoredUser(null)
          setStoredToken('')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [])

  const login = useCallback(
    async (payload) => {
      const data = await api.login(payload)
      persistSession(data.user, data.token)
      setPendingVerification(null)
      return data.user
    },
    [persistSession],
  )

  const signupSendOtp = useCallback((payload) => api.signupSendOtp(payload), [])

  const signup = useCallback(
    async (payload) => {
      const data = await api.signup(payload)
      persistSession(data.user, data.token)
      setPendingVerification(null)
      return data
    },
    [persistSession],
  )

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } finally {
      persistSession(null, '')
      setPendingVerification(null)
    }
  }, [persistSession])

  const updateProfile = useCallback(
    async (payload) => {
      const data = await api.updateProfile(payload)
      if (data?.user) {
        persistSession(data.user)
      }
      return data
    },
    [persistSession],
  )

  const forgotPassword = useCallback((payload) => api.forgotPassword(payload), [])
  const resetPassword = useCallback((payload) => api.resetPassword(payload), [])
  const sendOtp = useCallback((payload) => api.sendOtp(payload), [])
  const verifyOtp = useCallback(
    async (payload) => {
      const data = await api.verifyOtp(payload)
      if (data?.user) {
        persistSession(data.user, data.token)
        setPendingVerification(null)
      }
      return data
    },
    [persistSession],
  )

  const value = useMemo(
    () => ({
      user,
      loading,
      pendingVerification,
      setPendingVerification,
      login,
      signupSendOtp,
      signup,
      logout,
      updateProfile,
      forgotPassword,
      resetPassword,
      sendOtp,
      verifyOtp,
    }),
    [
      user,
      loading,
      pendingVerification,
      login,
      signupSendOtp,
      signup,
      logout,
      updateProfile,
      forgotPassword,
      resetPassword,
      sendOtp,
      verifyOtp,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
