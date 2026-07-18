'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { api, ApiError } from '@/lib/api'
import type { ApiUser, Role } from '@/lib/api-types'

interface AuthContextValue {
  user: ApiUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<ApiUser>
  register: (data: {
    name: string
    email: string
    password: string
    role: Role
    department?: string
  }) => Promise<ApiUser>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const TOKEN_KEY = 'eventflow_token'
const USER_KEY = 'eventflow_user'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Restore session from localStorage on first load
  useEffect(() => {
    const storedUser = localStorage.getItem(USER_KEY)
    const storedToken = localStorage.getItem(TOKEN_KEY)
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser))
      } catch {
        localStorage.removeItem(USER_KEY)
        localStorage.removeItem(TOKEN_KEY)
      }
    }
    setLoading(false)
  }, [])

  const persistSession = (token: string, authUser: ApiUser) => {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(authUser))
    setUser(authUser)
  }

  const login = async (email: string, password: string) => {
    const data = await api.post<{ token: string; user: ApiUser }>('/auth/login', { email, password })
    persistSession(data.token, data.user)
    return data.user
  }

  const register = async (payload: {
    name: string
    email: string
    password: string
    role: Role
    department?: string
  }) => {
    const data = await api.post<{ token: string; user: ApiUser }>('/auth/register', payload)
    persistSession(data.token, data.user)
    return data.user
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
    router.push('/')
  }

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

export { ApiError }
