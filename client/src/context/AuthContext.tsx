import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { ApiError, api } from '../lib/api'
import type { Profile } from '../types'

interface AuthContextValue {
  session: { user: { id: number } } | null
  profile: Profile | null
  loading: boolean
  error: string
  signIn: (username: string, password: string) => Promise<void>
  setAuthenticatedUser: (profile: Profile) => void
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  profile: null,
  loading: true,
  error: '',
  signIn: async () => {},
  setAuthenticatedUser: () => {},
  signOut: async () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadUser = useCallback(async () => {
    try {
      const user = await api<Profile>('/auth/me')
      setProfile(user)
      setError('')
    } catch (reason) {
      setProfile(null)
      if (reason instanceof ApiError && reason.status !== 401) {
        setError(reason.message)
      } else {
        setError('')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void loadUser() }, [loadUser])

  const signIn = async (username: string, password: string) => {
    const user = await api<Profile>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
    setProfile(user)
    setError('')
  }

  const signOut = async () => {
    await api('/auth/logout', { method: 'POST' })
    setProfile(null)
  }

  const session = profile ? { user: { id: profile.id } } : null
  return (
    <AuthContext.Provider value={{
      session, profile, loading, error, signIn, setAuthenticatedUser: setProfile, signOut,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
