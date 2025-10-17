import { useState, useEffect } from 'react'
import { 
  FilterOutlined, 
  CalendarOutlined, 
  UnorderedListOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CloseOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { toast } from 'sonner'
import { useDataStore } from '../store/useDataStore'
import type { FilterOptions, RecordWithDetails } from '../types'

export default function RecordsPage() {
  const navigate = useNavigate()
  const { records, categories, platforms, fetchRecords, deleteRecord } = useDataStore()
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list')
  const [showFilter, setShowFilter] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [filters, setFilters] = useState<FilterOptions>({
    type: 'all',
    category: '',
    platform: '',
    dateRange: undefined,
  })

  const [filteredRecords, setFilteredRecords] = useState<RecordWithDetails[]>([])

  useEffect(() => {
    fetchRecords(filters)
  }, [filters, fetchRecords])

  useEffect(() => {
    let filtered = records

    // 搜索过滤
    if (searchText) {
      filtered = filtered.filter(record => 
        record.description?.toLowerCase().includes(searchText.toLowerCase()) ||
        record.category.name.toLowerCase().includes(searchText.toLowerCase()) ||
        record.platform.name.toLowerCase().includes(searchText.toLowerCase())
      )
    }

    setFilteredRecords(filtered)
  }, [records, searchText])

  const handleDeleteRecord = async (recordId: string) => {
    try {
      await deleteRecord(recordId)
      toast.success('删除成功')
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const groupRecordsByDate = (records: RecordWithDetails[]) => {
    const grouped: { [key: string]: RecordWithDetails[] } = {}
    
    records.forEach(record => {
      const date = format(parseISO(record.transaction_date), 'yyyy-MM-dd')
      if (!grouped[date]) {
        grouped[date] = []
      }
      grouped[date].push(record)
    })

    return Object.entries(grouped).sort(([a], [b]) => b.localeCompare(a))
  }

  const getDateStats = (records: RecordWithDetails[]) => {
    const income = records.filter(r => r.type === 'income').reduce((sum, r) => sum + r.amount, 0)
    const expense = records.filter(r => r.type === 'expense').reduce((sum, r) => sum + r.amount, 0)
    return { income, expense }
  }

  const renderListView = () => {
    const groupedRecords = groupRecordsByDate(filteredRecords)

    if (groupedRecords.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="text-text-secondary mb-4 text-lg">暂无记录</div>
          <button 
            onClick={() => navigate('/input')}
            className="px-6 py-3 bg-gradient-primary text-white rounded-button font-medium hover:shadow-lg transition-all"
          >
            添加第一笔记录
          </button>
        </div>
      )
    }

    return (
      <div className="space-y-4">
        {groupedRecords.map(([date, dayRecords]) => {
          const stats = getDateStats(dayRecords)
          return (
            <div key={date} className="bg-white rounded-card shadow-card overflow-hidden">
              {/* 日期头部 */}
              <div className="px-6 py-4 bg-gradient-to-r from-primary-50 to-primary-100 border-b border-gray-100">
                <div className="flex justify-between items-center">
                  <div className="font-semibold text-text-primary">
                    {format(parseISO(date), 'MM月dd日')}
                  </div>
                  <div className="text-sm text-text-secondary">
                    <span className="text-success-600">收入 ¥{stats.income.toFixed(2)}</span>
                    <span className="mx-2">|</span>
                    <span className="text-error-600">支出 ¥{stats.expense.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              
              {/* 记录列表 */}
              <div className="divide-y divide-gray-100">
                {dayRecords.map(record => (
                  <div key={record.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {/* 分类图标 */}
                        <div 
                          className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-medium"
                          style={{ backgroundColor: record.category.color }}
                        >
                          {record.category.icon}
                        </div>
                        
                        {/* 记录信息 */}
                        <div>
                          <div className="font-medium text-text-primary mb-1">
                            {record.description || record.category.name}
                          </div>
                          <div className="text-sm text-text-secondary">
                            {record.platform.name}
                          </div>
                        </div>
                      </div>
                      
                      {/* 金额和操作 */}
                      <div className="flex items-center gap-3">
                        <div className={`font-semibold text-lg ${
                          record.type === 'income' ? 'text-success-600' : 'text-error-600'
                        }`}>
                          {record.type === 'income' ? '+' : '-'}¥{record.amount.toFixed(2)}
                        </div>
                        
                        <div className="flex gap-1">
                          <button 
                            onClick={() => navigate(`/input?edit=${record.id}`)}
                            className="w-8 h-8 rounded-lg bg-gray-100 text-text-secondary hover:bg-primary-100 hover:text-primary-600 transition-all flex items-center justify-center"
                          >
                            <EditOutlined className="text-sm" />
                          </button>
                          <button 
                            onClick={() => handleDeleteRecord(record.id)}
                            className="w-8 h-8 rounded-lg bg-gray-100 text-text-secondary hover:bg-error-100 hover:text-error-600 transition-all flex items-center justify-center"
                          >
                            <DeleteOutlined className="text-sm" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  const renderCalendarView = () => {
    const [selectedDate, setSelectedDate] = useState<Date | null>(null)
    const recordsByDate: { [key: string]: RecordWithDetails[] } = {}
    
    filteredRecords.forEach(record => {
      const date = format(parseISO(record.transaction_date), 'yyyy-MM-dd')
      if (!recordsByDate[date]) {
        recordsByDate[date] = []
      }
      recordsByDate[date].push(record)
    })

    const renderSelectedDateRecords = () => {
      if (!selectedDate) return null
      
      const dateStr = format(selectedDate, 'yyyy-MM-dd')
      const dayRecords = recordsByDate[dateStr] || []
      
      if (dayRecords.length === 0) {
        return (
          <div className="text-center py-8 text-text-secondary">
            当天暂无记录
          </div>
        )
      }
      
      return (
        <div className="space-y-3">
          {dayRecords.map(record => (
            <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm"
                  style={{ backgroundColor: record.category.color }}
                >
                  {record.category.icon}
                </div>
                <div>
                  <div className="font-medium text-text-primary">
                    {record.description || record.category.name}
                  </div>
                  <div className="text-sm text-text-secondary">
                    {record.platform.name}
                  </div>
                </div>
              </div>
              <div className={`font-semibold ${
                record.type === 'income' ? 'text-success-600' : 'text-error-600'
              }`}>
                {record.type === 'income' ? '+' : '-'}¥{record.amount.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      )
    }

    const currentMonth = format(selectedDate || new Date(), 'yyyy-MM')
    const monthRecords = filteredRecords.filter(record => 
      format(parseISO(record.transaction_date), 'yyyy-MM') === currentMonth
    )
    
    return (
      <div className="space-y-6">
        {/* 日历网格 */}
        <div className="bg-white rounded-card shadow-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-text-primary">
              {format(selectedDate || new Date(), 'yyyy年MM月')}
            </h3>
            <div className="flex gap-2">
              <button 
                onClick={() => setSelectedDate(new Date(selectedDate?.getFullYear() || new Date().getFullYear(), (selectedDate?.getMonth() || new Date().getMonth()) - 1, 1))}
                className="w-8 h-8 rounded-lg bg-gray-100 text-text-secondary hover:bg-primary-100 hover:text-primary-600 transition-all flex items-center justify-center"
              >
                ‹
              </button>
              <button 
                onClick={() => setSelectedDate(new Date(selectedDate?.getFullYear() || new Date().getFullYear(), (selectedDate?.getMonth() || new Date().getMonth()) + 1, 1))}
                className="w-8 h-8 rounded-lg bg-gray-100 text-text-secondary hover:bg-primary-100 hover:text-primary-600 transition-all flex items-center justify-center"
              >
                ›
              </button>
            </div>
          </div>
          
          {/* 星期标题 */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['日', '一', '二', '三', '四', '五', '六'].map(day => (
              <div key={day} className="text-center text-sm font-medium text-text-secondary py-2">
                {day}
              </div>
            ))}
          </div>
          
          {/* 日期网格 */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 42 }, (_, index) => {
              const startOfMonth = new Date(selectedDate?.getFullYear() || new Date().getFullYear(), selectedDate?.getMonth() || new Date().getMonth(), 1)
              const startOfWeek = startOfMonth.getDay()
              const date = new Date(startOfMonth)
              date.setDate(date.getDate() - startOfWeek + index)
              
              const dateStr = format(date, 'yyyy-MM-dd')
              const dayRecords = recordsByDate[dateStr] || []
              
              const isCurrentMonth = date.getMonth() === (selectedDate?.getMonth() || new Date().getMonth())
              const isToday = format(date, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
              const hasRecords = dayRecords.length > 0
              
              const stats = hasRecords ? getDateStats(dayRecords) : { income: 0, expense: 0 }
              
              return (
                <button
                  key={index}
                  onClick={() => setSelectedDate(date)}
                  className={`aspect-square p-1 rounded-lg text-sm transition-all ${
                    isCurrentMonth 
                      ? 'text-text-primary hover:bg-primary-50' 
                      : 'text-text-tertiary'
                  } ${
                    isToday ? 'bg-primary-100 text-primary-600 font-semibold' : ''
                  } ${
                    hasRecords ? 'border-2 border-primary-200' : ''
                  }`}
                >
                  <div className="flex flex-col items-center">
                    <span>{date.getDate()}</span>
                    {hasRecords && (
                      <div className="text-xs mt-1">
                        {stats.income > 0 && (
                          <div className="text-success-600">+{stats.income.toFixed(0)}</div>
                        )}
                        {stats.expense > 0 && (
                          <div className="text-error-600">-{stats.expense.toFixed(0)}</div>
                        )}
                      </div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
        
        {/* 选中日期的记录 */}
        {selectedDate && (
          <div className="bg-white rounded-card shadow-card p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              {format(selectedDate, 'yyyy年MM月dd日')} 的记录
            </h3>
            {renderSelectedDateRecords()}
          </div>
        )}
      </div>
    )
  }

  const renderFilterPanel = () => {
    if (!showFilter) return null

    return (
      <div className="bg-white rounded-card p-6 mb-6 shadow-card">
        <div className="space-y-6">
          <div>
            <div className="text-sm font-medium text-text-primary mb-3">类型</div>
            <div className="flex gap-2">
              {[
                { label: '全部', value: 'all' },
                { label: '收入', value: 'income' },
                { label: '支出', value: 'expense' }
              ].map(option => (
                <button
                  key={option.value}
                  onClick={() => setFilters(prev => ({ ...prev, type: option.value as any }))}
                  className={`px-4 py-2 rounded-button text-sm font-medium transition-all ${
                    (filters.type || 'all') === option.value
                      ? 'bg-gradient-primary text-white'
                      : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-sm font-medium text-text-primary mb-3">分类</div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilters(prev => ({ ...prev, category: '' }))}
                className={`px-3 py-2 rounded-button text-sm font-medium transition-all ${
                  !filters.category
                    ? 'bg-gradient-primary text-white'
                    : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
                }`}
              >
                全部分类
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setFilters(prev => ({ ...prev, category: cat.id }))}
                  className={`px-3 py-2 rounded-button text-sm font-medium transition-all ${
                    filters.category === cat.id
                      ? 'bg-gradient-primary text-white'
                      : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-sm font-medium text-text-primary mb-3">账户</div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilters(prev => ({ ...prev, platform: '' }))}
                className={`px-3 py-2 rounded-button text-sm font-medium transition-all ${
                  !filters.platform
                    ? 'bg-gradient-primary text-white'
                    : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
                }`}
              >
                全部账户
              </button>
              {platforms.map(platform => (
                <button
                  key={platform.id}
                  onClick={() => setFilters(prev => ({ ...prev, platform: platform.id }))}
                  className={`px-3 py-2 rounded-button text-sm font-medium transition-all ${
                    filters.platform === platform.id
                      ? 'bg-gradient-primary text-white'
                      : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
                  }`}
                >
                  {platform.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button 
              onClick={() => {
                setFilters({
                  type: 'all',
                  category: '',
                  platform: '',
                  dateRange: undefined,
                })
                setSearchText('')
              }}
              className="flex-1 py-3 bg-gray-100 text-text-secondary rounded-button font-medium hover:bg-gray-200 transition-all"
            >
              重置
            </button>
            <button 
              onClick={() => setShowFilter(false)}
              className="flex-1 py-3 bg-gradient-primary text-white rounded-button font-medium hover:shadow-lg transition-all"
            >
              确定
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100">
      {/* 头部 */}
      <div className="bg-white/90 backdrop-blur-md px-6 py-6 border-b border-gray-200/50">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-text-primary">流水记录</h1>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowFilter(!showFilter)}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                showFilter 
                  ? 'bg-gradient-primary text-white' 
                  : 'bg-white text-text-secondary border border-gray-200'
              }`}
            >
              <FilterOutlined />
            </button>
            <button 
              onClick={() => setViewMode(viewMode === 'list' ? 'calendar' : 'list')}
              className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-text-secondary border border-gray-200"
            >
              {viewMode === 'list' ? <CalendarOutlined /> : <UnorderedListOutlined />}
            </button>
          </div>
        </div>
        
        {/* 搜索框 */}
        <div className="relative">
          <SearchOutlined className="absolute left-4 top-1/2 transform -translate-y-1/2 text-text-secondary" />
          <input
            type="text"
            placeholder="搜索记录..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full pl-12 pr-12 py-3 bg-white rounded-button border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent"
          />
          {searchText && (
            <button
              onClick={() => setSearchText('')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-text-secondary"
            >
              <CloseOutlined />
            </button>
          )}
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-6">
        {renderFilterPanel()}
        
        {/* 视图切换 */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-2 px-4 py-2 rounded-button text-sm font-medium transition-all ${
              viewMode === 'list'
                ? 'bg-gradient-primary text-white'
                : 'bg-white text-text-secondary'
            }`}
          >
            <UnorderedListOutlined />
            列表视图
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={`flex items-center gap-2 px-4 py-2 rounded-button text-sm font-medium transition-all ${
              viewMode === 'calendar'
                ? 'bg-gradient-primary text-white'
                : 'bg-white text-text-secondary'
            }`}
          >
            <CalendarOutlined />
            日历视图
          </button>
        </div>

        {viewMode === 'list' ? renderListView() : renderCalendarView()}
      </div>

      {/* 悬浮添加按钮 */}
      <button
        onClick={() => navigate('/input')}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-primary text-white rounded-full shadow-lg flex items-center justify-center text-xl z-50 hover:shadow-xl transition-all"
      >
        <PlusOutlined />
      </button>
    </div>
  )
}