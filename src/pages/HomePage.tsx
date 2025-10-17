import { useEffect, useState } from 'react'
import { Card, Grid, Button } from 'antd-mobile'
import { 
  PlusOutlined, 
  CameraOutlined, 
  MessageOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  WalletOutlined,
  BellOutlined,
  UserOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useDataStore } from '../store/useDataStore'
import { useAuthStore } from '../store/useAuthStore'
import { format, subDays, startOfDay } from 'date-fns'

export default function HomePage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { records, platforms, getDashboardStats } = useDataStore()
  const [chartData, setChartData] = useState<any>(null)

  const stats = getDashboardStats()

  useEffect(() => {
    // 生成最近7天的趋势数据
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = startOfDay(subDays(new Date(), 6 - i))
      return date
    })

    const dailyData = last7Days.map(date => {
      const dateStr = format(date, 'yyyy-MM-dd')
      const dayRecords = records.filter(record => 
        record.transaction_date.startsWith(dateStr)
      )
      
      const income = dayRecords
        .filter(r => r.type === 'income')
        .reduce((sum, r) => sum + r.amount, 0)
      
      const expense = dayRecords
        .filter(r => r.type === 'expense')
        .reduce((sum, r) => sum + r.amount, 0)

      return {
        date: format(date, 'MM/dd'),
        income,
        expense,
      }
    })

    setChartData(dailyData)
  }, [records])

  const totalBalance = platforms.reduce((sum, platform) => sum + platform.balance, 0)

  const quickActions = [
    {
      key: 'manual',
      title: '手动记账',
      icon: <PlusOutlined />,
      color: '#1890ff',
      action: () => navigate('/input?mode=manual'),
    },
    {
      key: 'ocr',
      title: '拍照记账',
      icon: <CameraOutlined />,
      color: '#52c41a',
      action: () => navigate('/input?mode=ocr'),
    },
    {
      key: 'ai',
      title: 'AI记账',
      icon: <MessageOutlined />,
      color: '#722ed1',
      action: () => navigate('/input?mode=ai'),
    },
    {
      key: 'platforms',
      title: '账户管理',
      icon: <WalletOutlined />,
      color: '#fa8c16',
      action: () => navigate('/platforms'),
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-background">
      {/* 头部区域 */}
      <div className="bg-gradient-primary px-4 pt-12 pb-8 rounded-b-3xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-glass rounded-full flex items-center justify-center mr-3">
              <UserOutlined className="text-white text-lg" />
            </div>
            <div>
              <p className="text-white/80 text-sm">你好</p>
              <h1 className="text-white text-lg font-semibold">{user?.name || '用户'}</h1>
            </div>
          </div>
          <div className="w-10 h-10 bg-white/20 backdrop-blur-glass rounded-full flex items-center justify-center">
            <BellOutlined className="text-white text-lg" />
          </div>
        </div>

        {/* 余额卡片 */}
        <div className="bg-white/10 backdrop-blur-glass rounded-card p-6 shadow-glass">
          <p className="text-white/80 text-sm mb-2">Available Balance</p>
          <h2 className="text-white text-3xl font-bold mb-4">¥{totalBalance.toFixed(2)}</h2>
          
          {/* 快捷操作按钮 */}
          <div className="flex justify-between">
            <button 
              onClick={() => navigate('/input?type=income')}
              className="flex flex-col items-center p-3 bg-white/20 rounded-xl backdrop-blur-glass"
            >
              <ArrowUpOutlined className="text-white text-lg mb-1" />
              <span className="text-white text-xs">Top Up</span>
            </button>
            <button 
              onClick={() => navigate('/input?type=expense')}
              className="flex flex-col items-center p-3 bg-white/20 rounded-xl backdrop-blur-glass"
            >
              <ArrowDownOutlined className="text-white text-lg mb-1" />
              <span className="text-white text-xs">Send</span>
            </button>
            <button 
              onClick={() => navigate('/input')}
              className="flex flex-col items-center p-3 bg-white/20 rounded-xl backdrop-blur-glass"
            >
              <PlusOutlined className="text-white text-lg mb-1" />
              <span className="text-white text-xs">Request</span>
            </button>
            <button 
              onClick={() => navigate('/records')}
              className="flex flex-col items-center p-3 bg-white/20 rounded-xl backdrop-blur-glass"
            >
              <WalletOutlined className="text-white text-lg mb-1" />
              <span className="text-white text-xs">History</span>
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4">
        {/* 快捷操作区域 */}
        <div className="bg-white rounded-card shadow-card p-6 mb-6">
          <h3 className="text-text-primary font-semibold mb-4">Payment List</h3>
          <div className="grid grid-cols-4 gap-4">
            {quickActions.map(action => (
              <button
                key={action.key}
                onClick={action.action}
                className="flex flex-col items-center p-4 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-2 text-white"
                  style={{ backgroundColor: action.color }}
                >
                  {action.icon}
                </div>
                <span className="text-xs text-text-secondary text-center">{action.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 财务概览卡片 */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-card shadow-card p-4">
            <div className="flex items-center mb-2">
              <ArrowUpOutlined className="text-success mr-2" />
              <span className="text-text-secondary text-sm">本月收入</span>
            </div>
            <div className="text-2xl font-bold text-success">
              ¥{stats.monthlyIncome.toFixed(2)}
            </div>
          </div>

          <div className="bg-white rounded-card shadow-card p-4">
            <div className="flex items-center mb-2">
              <ArrowDownOutlined className="text-error mr-2" />
              <span className="text-text-secondary text-sm">本月支出</span>
            </div>
            <div className="text-2xl font-bold text-error">
              ¥{stats.monthlyExpense.toFixed(2)}
            </div>
          </div>
        </div>

        {/* 最近记录 */}
        <div className="bg-white rounded-card shadow-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-text-primary font-semibold">最近交易</h3>
            <button 
              onClick={() => navigate('/records')}
              className="text-primary-400 text-sm font-medium"
            >
              查看全部
            </button>
          </div>
          
          {records.slice(0, 3).length > 0 ? (
            <div className="space-y-4">
              {records.slice(0, 3).map(record => (
                <div key={record.id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white mr-3 text-lg"
                      style={{ backgroundColor: record.category.color }}
                    >
                      {record.category.icon}
                    </div>
                    <div>
                      <div className="font-medium text-text-primary">{record.category.name}</div>
                      <div className="text-sm text-text-secondary">
                        {record.platform.name} · {format(new Date(record.transaction_date), 'MM-dd')}
                      </div>
                    </div>
                  </div>
                  <div className={`font-bold text-lg ${
                    record.type === 'income' ? 'text-success' : 'text-error'
                  }`}>
                    {record.type === 'income' ? '+' : '-'}¥{record.amount.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <PlusOutlined className="text-2xl text-gray-400" />
              </div>
              <p className="text-text-secondary">还没有记录，快去记账吧！</p>
              <button 
                onClick={() => navigate('/input')}
                className="mt-4 bg-gradient-primary text-white px-6 py-2 rounded-button font-medium"
              >
                开始记账
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}