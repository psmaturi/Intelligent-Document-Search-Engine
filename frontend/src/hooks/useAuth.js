import { useState, useEffect, useCallback } from 'react'

const AUTH_KEY = 'docsearch_user'

export function useAuth() {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(AUTH_KEY)
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  const login = useCallback((userData) => {
    const u = { ...userData, loggedInAt: new Date().toISOString() }
    localStorage.setItem(AUTH_KEY, JSON.stringify(u))
    setUser(u)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_KEY)
    setUser(null)
  }, [])

  const signup = useCallback((userData) => {
    const u = { ...userData, createdAt: new Date().toISOString() }
    localStorage.setItem(AUTH_KEY, JSON.stringify(u))
    setUser(u)
  }, [])

  return {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    signup,
  }
}
