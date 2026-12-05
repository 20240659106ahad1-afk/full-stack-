import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Profile } from '../types'

interface AuthContextValue {
  session: Session | null
  profile: Profile | null
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  profile: null,
  loading: true,
  signOut: async () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    let authEventReceived = false
    let activeUserId: string | null = null

    const loadProfileFor = async (userId: string) => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, full_name, mobile, is_admin, created_at')
        .eq('id', userId)
        .maybeSingle()

      if (error) {
        console.error('Error loading profile:', error)
      }
      if (!isMounted || activeUserId !== userId) return
      setProfile(data as Profile | null)
      setLoading(false)
    }

    const { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
      authEventReceived = true
      activeUserId = newSession?.user.id ?? null
      setSession(newSession)
      if (newSession) {
        void loadProfileFor(newSession.user.id)
      } else {
        setProfile(null)
        setLoading(false)
      }
    })

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!isMounted || authEventReceived) return
      if (error) {
        console.error('Error getting session:', error)
      }

      const initialSession = data.session
      activeUserId = initialSession?.user.id ?? null
      setSession(initialSession)
      if (initialSession) {
        void loadProfileFor(initialSession.user.id)
      } else {
        setLoading(false)
      }
    })

    return () => {
      isMounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
    setProfile(null)
  }

  return (
    <AuthContext.Provider value={{ session, profile, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
