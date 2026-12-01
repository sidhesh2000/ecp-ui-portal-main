import React, { createContext, useContext, useState, useEffect } from 'react'

interface AuthContextType {
  isAuthenticated: boolean
  login: (username: string, password: string) => boolean
  logout: () => void
  user: string | null
}

const AuthContext = createContext<AuthContextType | null>(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState<string | null>(null)

  // Static credentials
  const VALID_USERNAME = 'admin'
  const VALID_PASSWORD = 'Tcs@1234'

  useEffect(() => {
    // Check if user is already logged in (localStorage)
    const storedAuth = localStorage.getItem('analytics_auth')
    if (storedAuth === 'true') {
      const storedUser = localStorage.getItem('analytics_user')
      if (storedUser) {
        setIsAuthenticated(true)
        setUser(storedUser)
      }
    }
  }, [])

  const login = (username: string, password: string): boolean => {
    if (username === VALID_USERNAME && password === VALID_PASSWORD) {
      setIsAuthenticated(true)
      setUser(username)
      localStorage.setItem('analytics_auth', 'true')
      localStorage.setItem('analytics_user', username)
      return true
    }
    return false
  }

  const logout = () => {
    setIsAuthenticated(false)
    setUser(null)
    localStorage.removeItem('analytics_auth')
    localStorage.removeItem('analytics_user')
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, user }}>
      {children}
    </AuthContext.Provider>
  )
}