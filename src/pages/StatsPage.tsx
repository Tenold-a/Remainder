import { useState, useEffect } from 'react'
import { 
  BarChartOutlined, 
  PieChartOutlined, 
  DownloadOutlined,
  CalendarOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  LineChartOutlined
} from '@ant-design/icons'
import { DonutChart, BarChart, AreaChart } from '@tremor/react'
import { format, startOfMonth, endOfMonth, subMonths, parseISO } from 'date-fns'
import { toast } from 'sonner'
import { useDataStore } from '../store/useDataStore'

export default function StatsPage() {
  const { records, categories, platforms } = useDataStore()
  const [timeRange, setTimeRange] = useState('month')
  const [chartType, setChartType] = useState('category')
  const [statsData, setStatsData] = useState<any>(null)

  useEffect(() => {
    generateStatsData()
  }, [records, timeRange, chartType])

  const generateStatsData = () => {
    let filteredRecords = records

    // 时间范围过滤
    const now = new Date()
    if (timeRange === 'month') {
      const start = startOfMonth(now)
      const end = endOfMonth(now)
      filteredRecords = records.filter(record => {
        const recordDate = parseISO(record.transaction_date)
        return recordDate >= start && recordDate <= end
      })
    } else if (timeRange === 'quarter') {
      const start = startOfMonth(subMonths(now, 2))
      filteredRecords = records.filter(record => {
        const recordDate = parseISO(record.transaction_date)
        return recordDate >= start
      })
    } else if (timeRange === 'year') {
      const start = new Date(now.getFullYear(), 0, 1)
      filteredRecords = records.filter(record => {
        const recordDate = parseISO(record.transaction_date)
        return recordDate >= start
      })
    }

    if (chartType === 'category') {
      generateCategoryStats(filteredRecords)
    } else if (chartType === 'platform') {
      generatePlatformStats(filteredRecords)
    } else if (chartType === 'trend') {
      generateTrendStats(filteredRecords)
    }
  }

  const generateCategoryStats = (records: any[]) => {
    const incomeByCategory: { [key: string]: number } = {}
    const expenseByCategory: { [key: string]: number } = {}

    records.forEach(record => {
      const categoryName = record.category.name
      if (record.type === 'income') {
        incomeByCategory[categoryName] = (incomeByCategory[categoryName] || 0) + record.amount
      } else {
        expenseByCategory[categoryName] = (expenseByCategory[categoryName] || 0) + record.amount
      }
    })

    const expenseCategories = Object.keys(expenseByCategory).sort((a, b) => expenseByCategory[b] - expenseByCategory[a])
    const incomeCategories = Object.keys(incomeByCategory).sort((a, b) => incomeByCategory[b] - incomeByCategory[a])

    const totalExpense = Object.values(expenseByCategory).reduce((sum, amount) => sum + amount, 0)
    const totalIncome = Object.values(incomeByCategory).reduce((sum, amount) => sum + amount, 0)

    const expenseColors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57',
      '#FF9FF3', '#54A0FF', '#5F27CD', '#00D2D3', '#FF9F43'
    ]
    
    const incomeColors = [
      '#26DE81', '#2BCBBA', '#45AAF2', '#A55EEA', '#FFA726',
      '#66BB6A', '#42A5F5', '#AB47BC', '#26C6DA', '#FFCA28'
    ]

    setStatsData({
      expense: {
        data: expenseCategories.length > 0 ? expenseCategories.map((cat, index) => ({
          name: cat,
          value: expenseByCategory[cat],
          color: expenseColors[index % expenseColors.length]
        })) : [{ name: '无数据', value: 0, color: '#ccc' }],
        total: totalExpense,
        details: expenseCategories.length > 0 ? expenseCategories.map(cat => ({
          name: cat,
          amount: expenseByCategory[cat],
          percentage: ((expenseByCategory[cat] / totalExpense) * 100).toFixed(1)
        })) : []
      },
      income: {
        data: incomeCategories.length > 0 ? incomeCategories.map((cat, index) => ({
          name: cat,
          value: incomeByCategory[cat],
          color: incomeColors[index % incomeColors.length]
        })) : [{ name: '无数据', value: 0, color: '#ccc' }],
        total: totalIncome,
        details: incomeCategories.length > 0 ? incomeCategories.map(cat => ({
          name: cat,
          amount: incomeByCategory[cat],
          percentage: ((incomeByCategory[cat] / totalIncome) * 100).toFixed(1)
        })) : []
      }
    })
  }

  const generatePlatformStats = (records: any[]) => {
    const platformStats: { [key: string]: { income: number, expense: number } } = {}

    records.forEach(record => {
      const platformName = record.platform.name
      if (!platformStats[platformName]) {
        platformStats[platformName] = { income: 0, expense: 0 }
      }
      
      if (record.type === 'income') {
        platformStats[platformName].income += record.amount
      } else {
        platformStats[platformName].expense += record.amount
      }
    })

    const platformNames = Object.keys(platformStats)
    
    setStatsData({
      data: platformNames.length > 0 ? platformNames.map(name => ({
        name,
        收入: platformStats[name].income,
        支出: platformStats[name].expense
      })) : [{ name: '无数据', 收入: 0, 支出: 0 }],
      details: platformNames.length > 0 ? platformNames.map(name => ({
        name,
        income: platformStats[name].income,
        expense: platformStats[name].expense,
        net: platformStats[name].income - platformStats[name].expense
      })) : []
    })
  }

  const generateTrendStats = (records: any[]) => {
    const dailyStats: { [key: string]: { income: number, expense: number } } = {}

    records.forEach(record => {
      const date = format(parseISO(record.transaction_date), 'yyyy-MM-dd')
      if (!dailyStats[date]) {
        dailyStats[date] = { income: 0, expense: 0 }
      }
      
      if (record.type === 'income') {
        dailyStats[date].income += record.amount
      } else {
        dailyStats[date].expense += record.amount
      }
    })

    const dates = Object.keys(dailyStats).sort()
    
    setStatsData({
      data: dates.length > 0 ? dates.map(date => ({
        date: format(parseISO(date), 'MM/dd'),
        收入: dailyStats[date].income,
        支出: dailyStats[date].expense
      })) : [{ date: '无数据', 收入: 0, 支出: 0 }]
    })
  }

  const handleExport = () => {
    const csvContent = generateCSV()
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `余数记账数据_${format(new Date(), 'yyyy-MM-dd')}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success('数据导出成功')
  }

  const generateCSV = () => {
    const headers = ['日期', '类型', '分类', '账户', '金额', '备注']
    const rows = records.map(record => [
      format(parseISO(record.transaction_date), 'yyyy-MM-dd HH:mm:ss'),
      record.type === 'income' ? '收入' : '支出',
      record.category.name,
      record.platform.name,
      record.amount,
      record.description || ''
    ])
    
    return [headers, ...rows].map(row => row.join(',')).join('\n')
  }

  const renderCategoryChart = () => {
    if (!statsData) return null

    return (
      <div className="space-y-6">
        {/* 支出分析 */}
        <div className="bg-white rounded-card shadow-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-error to-error/80 rounded-xl flex items-center justify-center">
              <ArrowDownOutlined className="text-white text-lg" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-text-primary">支出分析</h3>
              <p className="text-sm text-text-secondary">
                总支出 ¥{statsData.expense?.total?.toFixed(2) || '0.00'}
              </p>
            </div>
          </div>

          {statsData.expense && statsData.expense.total > 0 ? (
            <div>
              <div className="h-64 mb-6">
                <DonutChart
                  data={statsData.expense.data}
                  category="value"
                  index="name"
                  colors={['#EF4444', '#DC2626', '#F87171', '#FCA5A5', '#F97316', '#EAB308', '#8B5CF6', '#A855F7', '#EC4899', '#6366F1', '#3B82F6', '#06B6D4']}
                  valueFormatter={(value) => `¥${value.toFixed(2)}`}
                  showAnimation={true}
                  showTooltip={true}
                  customTooltip={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0]
                      return (
                        <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: data.color }}
                            />
                            <span className="text-sm font-medium text-gray-900">{data.payload.name}</span>
                          </div>
                          <div className="text-lg font-bold text-gray-900">
                            ¥{Number(data.value).toFixed(2)}
                          </div>
                          <div className="text-sm text-gray-600">
                            占比 {((Number(data.value) / statsData.expense.total) * 100).toFixed(1)}%
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
              </div>
              <div className="space-y-3">
                {statsData.expense.details && statsData.expense.details.length > 0 && 
                  statsData.expense.details.map((item: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: statsData.expense.data[index]?.color || '#ccc' }}
                        />
                        <span className="font-medium text-text-primary">{item.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-text-primary">¥{item.amount.toFixed(2)}</div>
                        <div className="text-sm text-text-secondary">{item.percentage}%</div>
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChartOutlined className="text-2xl text-gray-400" />
              </div>
              <p className="text-text-secondary">暂无支出数据</p>
            </div>
          )}
        </div>

        {/* 收入分析 */}
        <div className="bg-white rounded-card shadow-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-success to-success/80 rounded-xl flex items-center justify-center">
              <ArrowUpOutlined className="text-white text-lg" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-text-primary">收入分析</h3>
              <p className="text-sm text-text-secondary">
                总收入 ¥{statsData.income?.total?.toFixed(2) || '0.00'}
              </p>
            </div>
          </div>

          {statsData.income && statsData.income.total > 0 ? (
            <div>
              <div className="h-64 mb-6">
                <DonutChart
                  data={statsData.income.data}
                  category="value"
                  index="name"
                  colors={['#10B981', '#059669', '#34D399', '#6EE7B7', '#22C55E', '#16A34A', '#15803D', '#166534', '#14532D', '#6366F1', '#8B5CF6', '#A855F7']}
                  valueFormatter={(value) => `¥${value.toFixed(2)}`}
                  showAnimation={true}
                  showTooltip={true}
                  customTooltip={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0]
                      return (
                        <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: data.color }}
                            />
                            <span className="text-sm font-medium text-gray-900">{data.payload.name}</span>
                          </div>
                          <div className="text-lg font-bold text-gray-900">
                            ¥{Number(data.value).toFixed(2)}
                          </div>
                          <div className="text-sm text-gray-600">
                            占比 {((Number(data.value) / statsData.income.total) * 100).toFixed(1)}%
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
              </div>
              <div className="space-y-3">
                {statsData.income.details && statsData.income.details.length > 0 &&
                  statsData.income.details.map((item: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: statsData.income.data[index]?.color || '#ccc' }}
                        />
                        <span className="font-medium text-text-primary">{item.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-text-primary">¥{item.amount.toFixed(2)}</div>
                        <div className="text-sm text-text-secondary">{item.percentage}%</div>
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChartOutlined className="text-2xl text-gray-400" />
              </div>
              <p className="text-text-secondary">暂无收入数据</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  const renderPlatformChart = () => {
    if (!statsData || !statsData.data) return null

    return (
      <div className="bg-white rounded-card shadow-card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center">
            <BarChartOutlined className="text-white text-lg" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-text-primary">账户分析</h3>
            <p className="text-sm text-text-secondary">各账户收支对比</p>
          </div>
        </div>

        <div className="h-64 mb-6">
          <BarChart
            data={statsData.data}
            index="name"
            categories={["收入", "支出"]}
            colors={["#10B981", "#EF4444"]}
            valueFormatter={(value) => `¥${value.toFixed(2)}`}
            showAnimation={true}
            showGridLines={true}
            showXAxis={true}
            showYAxis={true}
            showTooltip={true}
            showLegend={true}
            customTooltip={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg p-3">
                    <p className="text-sm font-medium text-gray-900 mb-2">{label}</p>
                    {payload.map((entry, index) => (
                      <div key={index} className="flex items-center justify-between gap-3 mb-1">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: entry.color }}
                          />
                          <span className="text-sm text-gray-700">{entry.dataKey}</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900">
                          ¥{Number(entry.value).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                )
              }
              return null
            }}
          />
        </div>

        <div className="space-y-3">
          {statsData.details && statsData.details.length > 0 ? (
            statsData.details.map((item: any, index: number) => (
              <div key={index} className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-text-primary">{item.name}</span>
                  <div className={`font-bold text-lg ${item.net >= 0 ? 'text-success' : 'text-error'}`}>
                    ¥{item.net.toFixed(2)}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-sm text-text-secondary mb-1">收入</div>
                    <div className="font-semibold text-success">¥{item.income.toFixed(2)}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-text-secondary mb-1">支出</div>
                    <div className="font-semibold text-error">¥{item.expense.toFixed(2)}</div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChartOutlined className="text-2xl text-gray-400" />
              </div>
              <p className="text-text-secondary">暂无账户数据</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  const renderTrendChart = () => {
    if (!statsData || !statsData.data) return null

    return (
      <div className="bg-white rounded-card shadow-card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
            <LineChartOutlined className="text-white text-lg" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-text-primary">趋势分析</h3>
            <p className="text-sm text-text-secondary">收支变化趋势</p>
          </div>
        </div>

        <div className="h-80">
          <AreaChart
            data={statsData.data}
            index="date"
            categories={["收入", "支出"]}
            colors={["indigo", "rose"]}
            valueFormatter={(value) => `¥${value.toFixed(2)}`}
            showAnimation={true}
            showGridLines={true}
            showXAxis={true}
            showYAxis={true}
            showTooltip={true}
            showLegend={true}
            fillVariant="solid"
            connectNulls={true}
            customTooltip={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg p-3">
                    <p className="text-sm font-medium text-gray-900 mb-2">{label}</p>
                    {payload.map((entry, index) => (
                      <div key={index} className="flex items-center justify-between gap-3 mb-1">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: entry.color }}
                          />
                          <span className="text-sm text-gray-700">{entry.dataKey}</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900">
                          ¥{Number(entry.value).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                )
              }
              return null
            }}
          />
        </div>

        {/* 图例 - 优化样式 */}
        <div className="flex justify-center gap-8 mt-6">
          <div className="flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-full">
            <div className="w-3 h-3 bg-emerald-500 rounded-full shadow-sm"></div>
            <span className="text-sm font-medium text-gray-700">收入</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-full">
            <div className="w-3 h-3 bg-red-500 rounded-full shadow-sm"></div>
            <span className="text-sm font-medium text-gray-700">支出</span>
          </div>
        </div>
      </div>
    )
  }

  // 计算总览数据
  const calculateOverview = () => {
    let filteredRecords = records

    // 时间范围过滤
    const now = new Date()
    if (timeRange === 'month') {
      const start = startOfMonth(now)
      const end = endOfMonth(now)
      filteredRecords = records.filter(record => {
        const recordDate = parseISO(record.transaction_date)
        return recordDate >= start && recordDate <= end
      })
    }

    const totalIncome = filteredRecords
      .filter(record => record.type === 'income')
      .reduce((sum, record) => sum + record.amount, 0)
    
    const totalExpense = filteredRecords
      .filter(record => record.type === 'expense')
      .reduce((sum, record) => sum + record.amount, 0)

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      recordCount: filteredRecords.length
    }
  }

  const overview = calculateOverview()

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100">
      {/* 头部 */}
      <div className="bg-white/90 backdrop-blur-md px-6 py-6 border-b border-gray-200/50">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-text-primary">
            统计分析
          </h1>
          <button 
            onClick={handleExport}
            className="bg-gradient-primary text-white px-4 py-2 rounded-button font-medium flex items-center gap-2"
          >
            <DownloadOutlined /> 导出
          </button>
        </div>

        {/* 总览卡片 */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-br from-success to-success/80 rounded-card p-4 text-white">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm opacity-90">总收入</span>
              <ArrowUpOutlined className="text-lg" />
            </div>
            <div className="text-2xl font-bold">¥{overview.totalIncome.toFixed(2)}</div>
          </div>
          
          <div className="bg-gradient-to-br from-error to-error/80 rounded-card p-4 text-white">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm opacity-90">总支出</span>
              <ArrowDownOutlined className="text-lg" />
            </div>
            <div className="text-2xl font-bold">¥{overview.totalExpense.toFixed(2)}</div>
          </div>
        </div>

        {/* 净收支和记录数 */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-card p-4 shadow-card">
            <div className="text-sm text-text-secondary mb-1">净收支</div>
            <div className={`text-xl font-bold ${
              overview.balance >= 0 ? 'text-success' : 'text-error'
            }`}>
              ¥{overview.balance.toFixed(2)}
            </div>
          </div>
          
          <div className="bg-white rounded-card p-4 shadow-card">
            <div className="text-sm text-text-secondary mb-1">记录数</div>
            <div className="text-xl font-bold text-text-primary">{overview.recordCount}</div>
          </div>
        </div>

        {/* 时间范围选择 */}
        <div className="flex gap-2">
          {[
            { label: '本月', value: 'month' },
            { label: '近3个月', value: 'quarter' },
            { label: '本年', value: 'year' },
            { label: '全部', value: 'all' },
          ].map(option => (
            <button
              key={option.value}
              onClick={() => setTimeRange(option.value)}
              className={`px-4 py-2 rounded-button text-sm font-medium transition-all ${
                timeRange === option.value
                  ? 'bg-gradient-primary text-white'
                  : 'bg-white text-text-secondary border border-gray-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* 图表选项卡 */}
      <div className="px-6 py-4 bg-white/50 backdrop-blur-sm border-b border-gray-200/50">
        <div className="flex gap-2">
          {[
            { label: '分类统计', value: 'category', icon: <PieChartOutlined /> },
            { label: '账户统计', value: 'platform', icon: <BarChartOutlined /> },
            { label: '趋势分析', value: 'trend', icon: <LineChartOutlined /> },
          ].map(tab => (
            <button
              key={tab.value}
              onClick={() => setChartType(tab.value)}
              className={`flex items-center gap-2 px-4 py-2 rounded-button text-sm font-medium transition-all ${
                chartType === tab.value
                  ? 'bg-gradient-primary text-white'
                  : 'bg-white text-text-secondary'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-6">
        {chartType === 'category' && renderCategoryChart()}
        {chartType === 'platform' && renderPlatformChart()}
        {chartType === 'trend' && renderTrendChart()}
      </div>
    </div>
  )
}