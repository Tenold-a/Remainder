import { createClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// 初始化用户默认数据的函数
export const initializeUserDefaults = async (userId: string) => {
  try {
    const { error } = await supabase.rpc('initialize_user_defaults', {
      user_uuid: userId
    })
    
    if (error) {
      console.error('Error initializing user defaults:', error)
      throw error
    }
  } catch (error) {
    console.error('Failed to initialize user defaults:', error)
    throw error
  }
}