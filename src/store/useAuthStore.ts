import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase, initializeUserDefaults } from '../lib/supabase'
import type { User } from '../types'

interface AuthState {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name?: string) => Promise<void>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<User>) => Promise<void>
  initialize: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      loading: false,

      signIn: async (email: string, password: string) => {
        set({ loading: true })
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          })

          if (error) throw error

          if (data.user) {
            const { data: userData, error: userError } = await supabase
              .from('users')
              .select('*')
              .eq('id', data.user.id)
              .single()

            if (userError) {
              // 如果用户不存在，创建用户记录
              const { data: newUser, error: createError } = await supabase
                .from('users')
                .insert({
                  id: data.user.id,
                  email: data.user.email!,
                  name: data.user.user_metadata?.name || null,
                  avatar_url: data.user.user_metadata?.avatar_url || null,
                })
                .select()
                .single()

              if (createError) throw createError

              // 初始化用户默认数据
              await initializeUserDefaults(data.user.id)

              set({ user: newUser, loading: false })
            } else {
              set({ user: userData, loading: false })
            }
          }
        } catch (error) {
          console.error('Sign in error:', error)
          set({ loading: false })
          throw error
        }
      },

      signUp: async (email: string, password: string, name?: string) => {
        set({ loading: true })
        try {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                name: name || '',
              },
            },
          })

          if (error) throw error

          if (data.user) {
            const { data: newUser, error: createError } = await supabase
              .from('users')
              .insert({
                id: data.user.id,
                email: data.user.email!,
                name: name || null,
              })
              .select()
              .single()

            if (createError) throw createError

            // 初始化用户默认数据
            await initializeUserDefaults(data.user.id)

            set({ user: newUser, loading: false })
          }
        } catch (error) {
          console.error('Sign up error:', error)
          set({ loading: false })
          throw error
        }
      },

      signOut: async () => {
        set({ loading: true })
        try {
          const { error } = await supabase.auth.signOut()
          if (error) throw error
          set({ user: null, loading: false })
        } catch (error) {
          console.error('Sign out error:', error)
          set({ loading: false })
          throw error
        }
      },

      updateProfile: async (updates: Partial<User>) => {
        const { user } = get()
        if (!user) throw new Error('No user logged in')

        set({ loading: true })
        try {
          const { data, error } = await supabase
            .from('users')
            .update(updates)
            .eq('id', user.id)
            .select()
            .single()

          if (error) throw error

          set({ user: data, loading: false })
        } catch (error) {
          console.error('Update profile error:', error)
          set({ loading: false })
          throw error
        }
      },

      initialize: async () => {
        set({ loading: true })
        try {
          const { data: { session } } = await supabase.auth.getSession()
          
          if (session?.user) {
            const { data: userData, error } = await supabase
              .from('users')
              .select('*')
              .eq('id', session.user.id)
              .single()

            if (error) {
              console.error('Error fetching user data:', error)
            } else {
              set({ user: userData })
            }
          }
        } catch (error) {
          console.error('Initialize error:', error)
        } finally {
          set({ loading: false })
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user }),
    }
  )
)