export interface User {
  id: string
  email: string
  name?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  user_id: string
  name: string
  type: 'income' | 'expense'
  icon: string
  color: string
  created_at: string
  updated_at: string
}

export interface Platform {
  id: string
  user_id: string
  name: string
  type: 'cash' | 'bank_card' | 'credit_card' | 'alipay' | 'wechat' | 'other'
  balance: number
  icon: string
  color: string
  created_at: string
  updated_at: string
}

export interface Record {
  id: string
  user_id: string
  category_id: string
  platform_id: string
  amount: number
  type: 'income' | 'expense'
  description?: string
  date: string
  created_at: string
  updated_at: string
}

export interface RecordWithDetails extends Record {
  category: Category
  platform: Platform
}

export interface DashboardStats {
  totalIncome: number
  totalExpense: number
  balance: number
  monthlyIncome: number
  monthlyExpense: number
  monthlyBalance: number
}

export interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    backgroundColor?: string[]
    borderColor?: string
    borderWidth?: number
  }[]
}

export interface FilterOptions {
  type?: 'income' | 'expense' | 'all'
  category?: string
  platform?: string
  dateRange?: {
    start: string
    end: string
  }
}

export interface OCRResult {
  text: string
  confidence: number
  amount?: number
  description?: string
}

export interface AIDialogMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface AIAnalysisResult {
  amount: number
  type: 'income' | 'expense'
  category: string
  description: string
  confidence: number
}