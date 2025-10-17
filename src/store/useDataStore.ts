import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { Category, Platform, Record, RecordWithDetails, FilterOptions, DashboardStats } from '../types'

interface DataState {
  categories: Category[]
  platforms: Platform[]
  records: RecordWithDetails[]
  loading: boolean
  
  // 数据获取
  fetchCategories: () => Promise<void>
  fetchPlatforms: () => Promise<void>
  fetchRecords: (filters?: FilterOptions) => Promise<void>
  
  // 分类管理
  createCategory: (category: Omit<Category, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
  updateCategory: (id: string, updates: Partial<Category>) => Promise<void>
  deleteCategory: (id: string) => Promise<void>
  
  // 平台管理
  createPlatform: (platform: Omit<Platform, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
  updatePlatform: (id: string, updates: Partial<Platform>) => Promise<void>
  deletePlatform: (id: string) => Promise<void>
  
  // 记录管理
  createRecord: (record: Omit<Record, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
  updateRecord: (id: string, updates: Partial<Record>) => Promise<void>
  deleteRecord: (id: string) => Promise<void>
  
  // 统计数据
  getDashboardStats: () => DashboardStats
  
  // 初始化
  initialize: (userId: string) => Promise<void>
}

export const useDataStore = create<DataState>((set, get) => ({
  categories: [],
  platforms: [],
  records: [],
  loading: false,

  fetchCategories: async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name')

      if (error) throw error
      set({ categories: data || [] })
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  },

  fetchPlatforms: async () => {
    try {
      const { data, error } = await supabase
        .from('platforms')
        .select('*')
        .order('name')

      if (error) throw error
      set({ platforms: data || [] })
    } catch (error) {
      console.error('Error fetching platforms:', error)
    }
  },

  fetchRecords: async (filters?: FilterOptions) => {
    try {
      let query = supabase
        .from('records')
        .select(`
          *,
          category:categories(*),
          platform:platforms(*)
        `)
        .order('transaction_date', { ascending: false })

      if (filters?.type && filters.type !== 'all') {
        query = query.eq('type', filters.type)
      }

      if (filters?.category) {
        query = query.eq('category_id', filters.category)
      }

      if (filters?.platform) {
        query = query.eq('platform_id', filters.platform)
      }

      if (filters?.dateRange) {
        query = query
          .gte('transaction_date', filters.dateRange.start)
          .lte('transaction_date', filters.dateRange.end)
      }

      const { data, error } = await query

      if (error) throw error
      set({ records: data || [] })
    } catch (error) {
      console.error('Error fetching records:', error)
    }
  },

  createCategory: async (category) => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .insert(category)
        .select()
        .single()

      if (error) throw error

      const { categories } = get()
      set({ categories: [...categories, data] })
    } catch (error) {
      console.error('Error creating category:', error)
      throw error
    }
  },

  updateCategory: async (id, updates) => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      const { categories } = get()
      set({
        categories: categories.map(cat => cat.id === id ? data : cat)
      })
    } catch (error) {
      console.error('Error updating category:', error)
      throw error
    }
  },

  deleteCategory: async (id) => {
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id)

      if (error) throw error

      const { categories } = get()
      set({ categories: categories.filter(cat => cat.id !== id) })
    } catch (error) {
      console.error('Error deleting category:', error)
      throw error
    }
  },

  createPlatform: async (platform) => {
    try {
      const { data, error } = await supabase
        .from('platforms')
        .insert(platform)
        .select()
        .single()

      if (error) throw error

      const { platforms } = get()
      set({ platforms: [...platforms, data] })
    } catch (error) {
      console.error('Error creating platform:', error)
      throw error
    }
  },

  updatePlatform: async (id, updates) => {
    try {
      const { data, error } = await supabase
        .from('platforms')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      const { platforms } = get()
      set({
        platforms: platforms.map(platform => platform.id === id ? data : platform)
      })
    } catch (error) {
      console.error('Error updating platform:', error)
      throw error
    }
  },

  deletePlatform: async (id) => {
    try {
      const { error } = await supabase
        .from('platforms')
        .delete()
        .eq('id', id)

      if (error) throw error

      const { platforms } = get()
      set({ platforms: platforms.filter(platform => platform.id !== id) })
    } catch (error) {
      console.error('Error deleting platform:', error)
      throw error
    }
  },

  createRecord: async (record) => {
    try {
      const { data, error } = await supabase
        .from('records')
        .insert(record)
        .select(`
          *,
          category:categories(*),
          platform:platforms(*)
        `)
        .single()

      if (error) throw error

      const { records } = get()
      set({ records: [data, ...records] })

      // 更新平台余额
      const { platforms } = get()
      const platform = platforms.find(p => p.id === record.platform_id)
      if (platform) {
        const balanceChange = record.type === 'income' ? record.amount : -record.amount
        await get().updatePlatform(platform.id, {
          balance: platform.balance + balanceChange
        })
      }
    } catch (error) {
      console.error('Error creating record:', error)
      throw error
    }
  },

  updateRecord: async (id, updates) => {
    try {
      const { data, error } = await supabase
        .from('records')
        .update(updates)
        .eq('id', id)
        .select(`
          *,
          category:categories(*),
          platform:platforms(*)
        `)
        .single()

      if (error) throw error

      const { records } = get()
      set({
        records: records.map(record => record.id === id ? data : record)
      })
    } catch (error) {
      console.error('Error updating record:', error)
      throw error
    }
  },

  deleteRecord: async (id) => {
    try {
      const { records } = get()
      const record = records.find(r => r.id === id)
      
      const { error } = await supabase
        .from('records')
        .delete()
        .eq('id', id)

      if (error) throw error

      set({ records: records.filter(r => r.id !== id) })

      // 更新平台余额
      if (record) {
        const { platforms } = get()
        const platform = platforms.find(p => p.id === record.platform_id)
        if (platform) {
          const balanceChange = record.type === 'income' ? -record.amount : record.amount
          await get().updatePlatform(platform.id, {
            balance: platform.balance + balanceChange
          })
        }
      }
    } catch (error) {
      console.error('Error deleting record:', error)
      throw error
    }
  },

  getDashboardStats: () => {
    const { records } = get()
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    const totalIncome = records
      .filter(r => r.type === 'income')
      .reduce((sum, r) => sum + r.amount, 0)

    const totalExpense = records
      .filter(r => r.type === 'expense')
      .reduce((sum, r) => sum + r.amount, 0)

    const monthlyRecords = records.filter(r => {
      const recordDate = new Date(r.transaction_date)
      return recordDate.getMonth() === currentMonth && recordDate.getFullYear() === currentYear
    })

    const monthlyIncome = monthlyRecords
      .filter(r => r.type === 'income')
      .reduce((sum, r) => sum + r.amount, 0)

    const monthlyExpense = monthlyRecords
      .filter(r => r.type === 'expense')
      .reduce((sum, r) => sum + r.amount, 0)

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      monthlyIncome,
      monthlyExpense,
      monthlyBalance: monthlyIncome - monthlyExpense,
    }
  },

  initialize: async (userId: string) => {
    set({ loading: true })
    try {
      await Promise.all([
        get().fetchCategories(),
        get().fetchPlatforms(),
        get().fetchRecords(),
      ])
    } catch (error) {
      console.error('Error initializing data store:', error)
    } finally {
      set({ loading: false })
    }
  },
}))