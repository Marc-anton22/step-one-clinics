'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useSession, signIn, signOut } from 'next-auth/react'
import { UserPayload } from '@/lib/auth'

interface AuthContextType {
  user: UserPayload | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (data: { email: string; password: string; name: string; phone?: string; role?: string }) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  signInWithGoogle: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession()
  const [user, setUser] = useState<UserPayload | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      setUser({
        id: (session.user as any).id,
        email: session.user.email!,
        name: session.user.name!,
        role: (session.user as any).role || 'PATIENT',
      })
      setLoading(false)
    } else if (status === 'unauthenticated') {
      setUser(null)
      setLoading(false)
    }
  }, [session, status])

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (data.success) {
        // Reload to refresh NextAuth session
        window.location.href = '/dashboard'
        return { success: true }
      }
      return { success: false, error: data.error }
    } catch {
      return { success: false, error: 'Login failed' }
    }
  }

  const register = async (data: { email: string; password: string; name: string; phone?: string; role?: string }) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (result.success) {
        // Auto-login after registration using custom login endpoint
        const loginRes = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: data.email, password: data.password }),
        })
        const loginData = await loginRes.json()
        if (loginData.success) {
          window.location.href = '/dashboard'
          return { success: true }
        }
        return { success: false, error: 'Registration successful but auto-login failed' }
      }
      return { success: false, error: result.error }
    } catch {
      return { success: false, error: 'Registration failed' }
    }
  }

  const logout = async () => {
    await signOut({ callbackUrl: '/' })
    setUser(null)
  }

  const refreshUser = async () => {
    window.location.reload()
  }

  const signInWithGoogle = async () => {
    await signIn('google', { callbackUrl: '/dashboard' })
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, signInWithGoogle }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}