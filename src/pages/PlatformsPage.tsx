import { useState, useMemo, useEffect } from 'react'
import { 
  Card, 
  List, 
  Button, 
  Modal, 
  Form, 
  Input, 
  Selector,
  FloatingBubble,
  SwipeAction,
  Grid,
  Popup,
  Divider,
  Dialog
} from 'antd-mobile'
import { 
  Plus,
  Edit3,
  Trash2,
  Wallet,
  CreditCard,
  Building2,
  Smartphone,
  MessageCircle,
  DollarSign,
  X,
  History,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownLeft,
  MoreHorizontal,
  Eye,
  EyeOff
} from 'lucide-react'
import { toast } from 'sonner'
import { useDataStore } from '../store/useDataStore'
import { useAuthStore } from '../store/useAuthStore'
import type { Platform, RecordWithDetails } from '../types'
import { format, parseISO, subDays, startOfDay, endOfDay, isWithinInterval } from 'date-fns'
import { AreaChart } from '@tremor/react'

const platformIcons = {
  cash: '💵',
  bank_card: '💳',
  credit_card: '💎',
  alipay: '🅰️',
  wechat: '💚',
  other: '💰',
}

const platformIconComponents = {
  cash: DollarSign,
  bank_card: CreditCard,
  credit_card: CreditCard,
  alipay: Smartphone,
  wechat: MessageCircle,
  other: Wallet,
}

const platformColors = [
  '#6366F1', '#8B5CF6', '#A855F7', '#EC4899', 
  '#10B981', '#F59E0B', '#EF4444', '#06B6D4'
]

// 编辑表单组件
function EditForm({ selectedPlatform, onFinish, onCancel, loading }: {
  selectedPlatform: Platform | null
  onFinish: (values: any) => void
  onCancel: () => void
  loading: boolean
}) {
  const [detailForm] = Form.useForm()

  // 当组件挂载时设置初始值
  useEffect(() => {
    if (selectedPlatform) {
      detailForm.setFieldsValue({
        name: selectedPlatform.name,
        type: selectedPlatform.type,
        balance: selectedPlatform.balance,
        color: selectedPlatform.color,
      })
    }
  }, [selectedPlatform, detailForm])

  return (
    <Card className="mb-4 bg-white/90 backdrop-blur-sm border border-purple-100">
      <Form
        form={detailForm}
        onFinish={onFinish}
        layout="vertical"
        className="space-y-4"
      >
        <Form.Item
          name="name"
          label="账户名称"
          rules={[{ required: true, message: '请输入账户名称' }]}
        >
          <Input placeholder="请输入账户名称" />
        </Form.Item>

        <Form.Item
          name="type"
          label="账户类型"
          rules={[{ required: true, message: '请选择账户类型' }]}
        >
          <Selector
            options={[
              { 
                label: (
                  <div className="flex items-center space-x-3">
                    <DollarSign size={20} className="text-green-600" />
                    <span>现金</span>
                  </div>
                ), 
                value: 'cash' 
              },
              { 
                label: (
                  <div className="flex items-center space-x-3">
                    <CreditCard size={20} className="text-blue-600" />
                    <span>银行卡</span>
                  </div>
                ), 
                value: 'bank_card' 
              },
              { 
                label: (
                  <div className="flex items-center space-x-3">
                    <CreditCard size={20} className="text-purple-600" />
                    <span>信用卡</span>
                  </div>
                ), 
                value: 'credit_card' 
              },
              { 
                label: (
                  <div className="flex items-center space-x-3">
                    <Smartphone size={20} className="text-blue-500" />
                    <span>支付宝</span>
                  </div>
                ), 
                value: 'alipay' 
              },
              { 
                label: (
                  <div className="flex items-center space-x-3">
                    <MessageCircle size={20} className="text-green-500" />
                    <span>微信支付</span>
                  </div>
                ), 
                value: 'wechat' 
              },
              { 
                label: (
                  <div className="flex items-center space-x-3">
                    <Wallet size={20} className="text-gray-600" />
                    <span>其他</span>
                  </div>
                ), 
                value: 'other' 
              },
            ]}
          />
        </Form.Item>

        <Form.Item
          name="balance"
          label="当前余额"
          rules={[{ required: true, message: '请输入当前余额' }]}
        >
          <Input type="number" placeholder="0.00" />
        </Form.Item>

        <Form.Item
          name="color"
          label="主题色"
          rules={[{ required: true, message: '请选择主题色' }]}
        >
          <Selector
            options={platformColors.map(color => ({
              label: (
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-6 h-6 rounded-full shadow-sm"
                    style={{ backgroundColor: color }}
                  />
                  <span className="font-medium">{color}</span>
                </div>
              ),
              value: color,
            }))}
          />
        </Form.Item>

        <div className="flex space-x-3">
          <Button
            block
            fill="outline"
            onClick={onCancel}
          >
            取消
          </Button>
          <Button
            block
            type="submit"
            color="primary"
            loading={loading}
            className="bg-gradient-to-r from-purple-600 to-blue-600 border-none"
          >
            保存
          </Button>
        </div>
      </Form>
    </Card>
  )
}

export default function PlatformsPage() {
  const { user } = useAuthStore()
  const { platforms, createPlatform, updatePlatform, deletePlatform, records } = useDataStore()
  
  const [showModal, setShowModal] = useState(false)
  const [editingPlatform, setEditingPlatform] = useState<Platform | null>(null)
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [showBalance, setShowBalance] = useState(true)
  
  // 详情抽屉状态
  const [showDetailDrawer, setShowDetailDrawer] = useState(false)
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(null)
  const [showEditForm, setShowEditForm] = useState(false)
  // 移除这里的 detailForm 创建，改为在需要时创建
  // const [detailForm] = Form.useForm()

  // 计算每日账户余额数据
  const dailyBalanceData = useMemo(() => {
    const days = 14 // 显示最近14天
    const today = new Date()
    const dates = Array.from({ length: days }, (_, i) => {
      const date = subDays(today, days - 1 - i)
      return startOfDay(date)
    })

    // 为每个日期创建数据点
    return dates.map(date => {
      const dataPoint: any = {
        date: format(date, 'MM/dd'),
        fullDate: format(date, 'yyyy-MM-dd')
      }

      // 为每个账户计算该日期的余额
      platforms.forEach(platform => {
        const platformRecords = records.filter(r => r.platform_id === platform.id)
        
        // 计算到该日期为止的累计余额变化
        const recordsUpToDate = platformRecords.filter(r => {
          const recordDate = parseISO(r.transaction_date)
          return recordDate <= endOfDay(date)
        })
        
        const balanceChange = recordsUpToDate.reduce((sum, record) => {
          return sum + (record.type === 'income' ? record.amount : -record.amount)
        }, 0)
        
        // 假设初始余额为当前余额减去所有交易变化
        const allRecords = platformRecords.reduce((sum, record) => {
          return sum + (record.type === 'income' ? record.amount : -record.amount)
        }, 0)
        const initialBalance = platform.balance - allRecords
        
        dataPoint[platform.name] = Math.max(0, initialBalance + balanceChange)
      })

      return dataPoint
    })
  }, [platforms, records])

  // 获取最近7天的交易记录
  const getRecentTransactions = (platformId: string, days: number = 7) => {
    const cutoffDate = subDays(new Date(), days)
    return records
      .filter(record => {
        const recordDate = parseISO(record.transaction_date)
        return record.platform_id === platformId && recordDate >= cutoffDate
      })
      .sort((a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime())
      .slice(0, 1) // 只取最近一笔
  }

  const handleSubmit = async (values: any) => {
    setLoading(true)
    try {
      const platformData = {
        user_id: user!.id,
        name: values.name,
        type: values.type,
        balance: parseFloat(values.balance) || 0,
        icon: platformIcons[values.type as keyof typeof platformIcons],
        color: values.color,
      }

      if (editingPlatform) {
        await updatePlatform(editingPlatform.id, platformData)
        toast.success('更新成功')
      } else {
        await createPlatform(platformData)
        toast.success('添加成功')
      }
      
      setShowModal(false)
      setEditingPlatform(null)
      form.resetFields()
    } catch (error: any) {
      toast.error(error.message || '操作失败')
    } finally {
      setLoading(false)
    }
  }

  const handlePlatformClick = (platform: Platform) => {
    setSelectedPlatform(platform)
    setShowDetailDrawer(true)
    setShowEditForm(false)
    // detailForm 将在编辑表单渲染时创建，这里不需要设置字段值
  }

  const getPlatformRecords = (platformId: string): RecordWithDetails[] => {
    return records.filter(record => record.platform_id === platformId)
      .sort((a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime())
      .slice(0, 10)
  }

  const handleDetailEdit = async (values: any) => {
    if (!selectedPlatform) return
    
    setLoading(true)
    try {
      const platformData = {
        name: values.name,
        type: values.type,
        balance: parseFloat(values.balance) || 0,
        icon: platformIcons[values.type as keyof typeof platformIcons],
        color: values.color,
      }

      await updatePlatform(selectedPlatform.id, platformData)
      toast.success('更新成功')
      setShowEditForm(false)
      const updatedPlatform = { ...selectedPlatform, ...platformData }
      setSelectedPlatform(updatedPlatform)
    } catch (error: any) {
      toast.error(error.message || '更新失败')
    } finally {
      setLoading(false)
    }
  }

  const handleDetailDelete = async () => {
    if (!selectedPlatform) return

    const result = await Dialog.confirm({
      content: `确定要删除账户"${selectedPlatform.name}"吗？删除后相关的交易记录将无法关联到此账户。`,
    })

    if (result) {
      try {
        await deletePlatform(selectedPlatform.id)
        toast.success('删除成功')
        setShowDetailDrawer(false)
        setSelectedPlatform(null)
      } catch (error: any) {
        toast.error(error.message || '删除失败')
      }
    }
  }

  const handleEdit = (platform: Platform) => {
    setEditingPlatform(platform)
    form.setFieldsValue({
      name: platform.name,
      type: platform.type,
      balance: platform.balance,
      color: platform.color,
    })
    setShowModal(true)
  }

  const handleDelete = async (platformId: string) => {
    try {
      await deletePlatform(platformId)
      toast.success('删除成功')
    } catch (error: any) {
      toast.error(error.message || '删除失败')
    }
  }

  const handleAdd = () => {
    setEditingPlatform(null)
    form.resetFields()
    form.setFieldsValue({
      type: 'bank_card',
      balance: 0,
      color: platformColors[0],
    })
    setShowModal(true)
  }

  const totalBalance = platforms.reduce((sum, platform) => sum + platform.balance, 0)
  const totalIncome = records.filter(r => r.type === 'income').reduce((sum, r) => sum + r.amount, 0)
  const totalExpense = records.filter(r => r.type === 'expense').reduce((sum, r) => sum + r.amount, 0)

  const rightActions = (platform: Platform) => [
    {
      key: 'edit',
      text: '编辑',
      color: 'primary',
      onClick: () => handleEdit(platform)
    },
    {
      key: 'delete',
      text: '删除',
      color: 'danger',
      onClick: () => handleDelete(platform.id)
    },
  ]

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50 overflow-hidden">
      {/* 头部 */}
      <div className="bg-white/90 backdrop-blur-md px-4 py-6 border-b border-purple-100/50 flex-shrink-0">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            账户管理
          </h1>
          <Button
            fill="none"
            size="small"
            onClick={() => setShowBalance(!showBalance)}
            className="text-purple-600"
          >
            {showBalance ? <Eye size={20} /> : <EyeOff size={20} />}
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-28">
        {/* 总览卡片 - 包含堆积折线图 */}
        <div className="relative">
          <Card className="bg-white border border-purple-100/50 shadow-lg shadow-purple-500/10 overflow-hidden">
            <div className="p-4">
              {/* 标题和总资产 */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl">
                    <TrendingUp size={20} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">账户余额趋势</h3>
                    <p className="text-sm text-gray-500">最近14天各账户余额变化</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">
                    {showBalance ? `¥${totalBalance.toFixed(2)}` : '****'}
                  </div>
                  <div className="text-sm text-gray-500">{platforms.length} 个账户</div>
                </div>
              </div>

              {/* Tremor 面积图 */}
              {platforms.length > 0 && (
                <div className="mb-4">
                  {/* 图表容器 */}
                  <div className="h-48 mb-3">
                    <AreaChart
                      className="h-full"
                      data={dailyBalanceData}
                      index="date"
                      categories={platforms.map(platform => platform.name)}
                      colors={["indigo", "violet", "purple", "pink", "emerald", "amber", "red", "cyan"]}
                      valueFormatter={(value) => `¥${Number(value).toFixed(2)}`}
                      showLegend={false} // 隐藏默认图例，使用自定义图例
                      showGridLines={true}
                      showYAxis={true}
                      showXAxis={true}
                      showAnimation={true}
                      connectNulls={true}
                      customTooltip={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg p-3">
                              <p className="text-sm font-medium text-gray-900 mb-2">{label}</p>
                              {payload.map((entry, index) => (
                                <div key={index} className="flex items-center justify-between gap-3">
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
                  
                  {/* 自定义图例 - 显示在底部 */}
                  <div className="flex flex-wrap justify-center gap-4 px-2">
                    {platforms.map((platform) => (
                      <div key={platform.id} className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: platform.color }} // 使用平台实际颜色
                        />
                        <span className="text-sm text-gray-700 font-medium">{platform.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* 账户列表 - 增强版本 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">我的账户</h2>
            <Button
              fill="none"
              size="small"
              onClick={handleAdd}
              className="text-purple-600"
            >
              <Plus size={20} />
            </Button>
          </div>

          {platforms.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {platforms.map(platform => {
                const IconComponent = platformIconComponents[platform.type as keyof typeof platformIconComponents]
                const recentTransactions = getRecentTransactions(platform.id, 7)
                const recentRecord = recentTransactions[0]
                
                return (
                  <SwipeAction
                    key={platform.id}
                    rightActions={rightActions(platform)}
                  >
                    <Card 
                      className="bg-white/95 backdrop-blur-sm border border-purple-100/50 hover:shadow-xl hover:border-purple-200/60 transition-all duration-300 cursor-pointer"
                      onClick={() => handlePlatformClick(platform)}
                    >
                      <div className="flex items-center justify-between p-4">
                        {/* 左侧：图标和基本信息 */}
                        <div className="flex items-center space-x-4 flex-1">
                          <div 
                            className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-md"
                            style={{ 
                              background: `linear-gradient(135deg, ${platform.color}20, ${platform.color}35)`,
                              border: `2px solid ${platform.color}40`
                            }}
                          >
                            <IconComponent size={28} style={{ color: platform.color }} />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-2">
                              <h3 className="text-lg font-bold text-gray-900 truncate">{platform.name}</h3>
                              <span className="text-sm px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full font-medium">
                                {platform.type === 'cash' && '现金'}
                                {platform.type === 'bank_card' && '银行卡'}
                                {platform.type === 'credit_card' && '信用卡'}
                                {platform.type === 'alipay' && '支付宝'}
                                {platform.type === 'wechat' && '微信'}
                                {platform.type === 'other' && '其他'}
                              </span>
                            </div>
                            
                            {/* 最近7天交易信息 */}
                            {recentRecord ? (
                              <div className="space-y-1">
                                <div className="flex items-center space-x-2 text-sm text-gray-500">
                                  <History size={14} />
                                  <span className="truncate">
                                    {recentRecord.description || recentRecord.category.name}
                                  </span>
                                  <span>·</span>
                                  <span>{format(parseISO(recentRecord.transaction_date), 'MM/dd')}</span>
                                </div>
                                <div className="flex items-center space-x-2 text-xs">
                                  <span className={`px-2 py-0.5 rounded-full font-medium ${
                                    recentRecord.type === 'income' 
                                      ? 'bg-green-100 text-green-700' 
                                      : 'bg-red-100 text-red-700'
                                  }`}>
                                    {recentRecord.type === 'income' ? '收入' : '支出'}
                                  </span>
                                  <span className={`font-semibold ${
                                    recentRecord.type === 'income' ? 'text-green-600' : 'text-red-600'
                                  }`}>
                                    {recentRecord.type === 'income' ? '+' : '-'}¥{recentRecord.amount.toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="text-sm text-gray-400">最近7天无交易记录</div>
                            )}
                          </div>
                        </div>

                        {/* 右侧：余额和占比 */}
                        <div className="text-right ml-4">
                          <div className="text-xl font-bold text-gray-900 mb-2">
                            {showBalance ? `¥${platform.balance.toFixed(2)}` : '****'}
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="text-sm text-gray-500 font-medium">
                              {totalBalance > 0 ? ((platform.balance / totalBalance) * 100).toFixed(1) : '0.0'}%
                            </div>
                            {/* 占比进度条 */}
                            <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className="h-full rounded-full transition-all duration-500"
                                style={{ 
                                  width: `${totalBalance > 0 ? (platform.balance / totalBalance) * 100 : 0}%`,
                                  backgroundColor: platform.color
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </SwipeAction>
                )
              })}
            </div>
          ) : (
            <Card className="bg-white/90 backdrop-blur-sm border border-purple-100/50">
              <div className="text-center py-16 text-gray-500">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl flex items-center justify-center">
                  <CreditCard size={32} className="text-purple-400" />
                </div>
                <p className="text-gray-600">暂无账户</p>
                <p className="text-sm text-gray-500 mb-6">添加您的第一个账户开始记账</p>
                <Button
                  color="primary"
                  onClick={handleAdd}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 border-none"
                >
                  <Plus size={16} className="mr-2" />
                  添加账户
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>



      {/* 添加/编辑账户弹窗 */}
      <Modal
        visible={showModal}
        title={editingPlatform ? '编辑账户' : '添加账户'}
        onClose={() => {
          setShowModal(false)
          setEditingPlatform(null)
          form.resetFields()
        }}
        bodyStyle={{
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          minHeight: '60vh'
        }}
      >
        <Form
          form={form}
          onFinish={handleSubmit}
          layout="vertical"
          className="space-y-6"
        >
          <Form.Item
            name="name"
            label="账户名称"
            rules={[{ required: true, message: '请输入账户名称' }]}
          >
            <Input placeholder="请输入账户名称" />
          </Form.Item>

          <Form.Item
            name="type"
            label="账户类型"
            rules={[{ required: true, message: '请选择账户类型' }]}
          >
            <Selector
              options={[
                { 
                  label: (
                    <div className="flex items-center space-x-3">
                      <DollarSign size={20} className="text-green-600" />
                      <span>现金</span>
                    </div>
                  ), 
                  value: 'cash' 
                },
                { 
                  label: (
                    <div className="flex items-center space-x-3">
                      <CreditCard size={20} className="text-blue-600" />
                      <span>银行卡</span>
                    </div>
                  ), 
                  value: 'bank_card' 
                },
                { 
                  label: (
                    <div className="flex items-center space-x-3">
                      <CreditCard size={20} className="text-purple-600" />
                      <span>信用卡</span>
                    </div>
                  ), 
                  value: 'credit_card' 
                },
                { 
                  label: (
                    <div className="flex items-center space-x-3">
                      <Smartphone size={20} className="text-blue-500" />
                      <span>支付宝</span>
                    </div>
                  ), 
                  value: 'alipay' 
                },
                { 
                  label: (
                    <div className="flex items-center space-x-3">
                      <MessageCircle size={20} className="text-green-500" />
                      <span>微信支付</span>
                    </div>
                  ), 
                  value: 'wechat' 
                },
                { 
                  label: (
                    <div className="flex items-center space-x-3">
                      <Wallet size={20} className="text-gray-600" />
                      <span>其他</span>
                    </div>
                  ), 
                  value: 'other' 
                },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="balance"
            label="初始余额"
            rules={[{ required: true, message: '请输入初始余额' }]}
          >
            <Input type="number" placeholder="0.00" />
          </Form.Item>

          <Form.Item
            name="color"
            label="主题色"
            rules={[{ required: true, message: '请选择主题色' }]}
          >
            <Selector
              options={platformColors.map(color => ({
                label: (
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-6 h-6 rounded-full shadow-sm"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-medium">{color}</span>
                  </div>
                ),
                value: color,
              }))}
            />
          </Form.Item>

          <div className="flex space-x-3 pt-4">
            <Button
              block
              fill="outline"
              onClick={() => {
                setShowModal(false)
                setEditingPlatform(null)
                form.resetFields()
              }}
            >
              取消
            </Button>
            <Button
              block
              type="submit"
              color="primary"
              loading={loading}
              className="bg-gradient-to-r from-purple-600 to-blue-600 border-none"
            >
              {editingPlatform ? '更新' : '添加'}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* 账户详情抽屉 */}
      <Popup
        visible={showDetailDrawer}
        onMaskClick={() => {
          setShowDetailDrawer(false)
          setSelectedPlatform(null)
          setShowEditForm(false)
        }}
        position="bottom"
        bodyStyle={{
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          minHeight: '70vh',
          maxHeight: '90vh',
          overflow: 'auto'
        }}
      >
        {selectedPlatform && (
          <div className="p-4">
            {/* 抽屉头部 */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">账户详情</h2>
              <Button
                fill="none"
                size="small"
                onClick={() => {
                  setShowDetailDrawer(false)
                  setSelectedPlatform(null)
                  setShowEditForm(false)
                }}
              >
                <X size={20} />
              </Button>
            </div>

            {/* 账户基本信息 */}
            <Card className="mb-4 bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-100">
              <div className="flex items-center space-x-4 mb-4">
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm"
                  style={{ 
                    background: `linear-gradient(135deg, ${selectedPlatform.color}15, ${selectedPlatform.color}25)`,
                    border: `1px solid ${selectedPlatform.color}30`
                  }}
                >
                  {(() => {
                    const IconComponent = platformIconComponents[selectedPlatform.type as keyof typeof platformIconComponents]
                    return <IconComponent size={28} style={{ color: selectedPlatform.color }} />
                  })()}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900">{selectedPlatform.name}</h3>
                  <p className="text-sm text-gray-500">
                    {selectedPlatform.type === 'cash' && '现金'}
                    {selectedPlatform.type === 'bank_card' && '银行卡'}
                    {selectedPlatform.type === 'credit_card' && '信用卡'}
                    {selectedPlatform.type === 'alipay' && '支付宝'}
                    {selectedPlatform.type === 'wechat' && '微信支付'}
                    {selectedPlatform.type === 'other' && '其他'}
                  </p>
                </div>
              </div>
              
              <div className="text-center py-6 bg-white/80 backdrop-blur-sm rounded-xl">
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {showBalance ? `¥${selectedPlatform.balance.toFixed(2)}` : '****'}
                </div>
                <div className="text-sm text-gray-500">当前余额</div>
              </div>
            </Card>

            {/* 操作按钮 */}
            <div className="flex space-x-3 mb-6">
              <Button
                block
                fill="outline"
                onClick={() => setShowEditForm(!showEditForm)}
                className="border-purple-200 text-purple-600"
              >
                <Edit3 size={16} className="mr-2" />
                编辑账户
              </Button>
              <Button
                block
                fill="outline"
                color="danger"
                onClick={handleDetailDelete}
              >
                <Trash2 size={16} className="mr-2" />
                删除账户
              </Button>
            </div>

            {/* 编辑表单 */}
            {showEditForm && (
              <EditForm 
                selectedPlatform={selectedPlatform}
                onFinish={handleDetailEdit}
                onCancel={() => setShowEditForm(false)}
                loading={loading}
              />
            )}

            {/* 交易记录 */}
            <Card className="bg-white/90 backdrop-blur-sm border border-purple-100">
              <div className="flex items-center space-x-2 mb-4">
                <History size={20} className="text-purple-600" />
                <h4 className="text-lg font-semibold text-gray-900">最近交易记录</h4>
              </div>
              
              {(() => {
                const platformRecords = getPlatformRecords(selectedPlatform.id)
                return platformRecords.length > 0 ? (
                  <div className="space-y-3">
                    {platformRecords.map(record => (
                      <div key={record.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm shadow-sm"
                            style={{ backgroundColor: record.category.color }}
                          >
                            {record.category.icon}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {record.description || record.category.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {format(parseISO(record.transaction_date), 'MM月dd日')}
                            </div>
                          </div>
                        </div>
                        <div className={`font-semibold ${
                          record.type === 'income' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {record.type === 'income' ? '+' : '-'}¥{record.amount.toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl flex items-center justify-center">
                      <History size={32} className="text-purple-400" />
                    </div>
                    <p className="text-gray-600">暂无交易记录</p>
                  </div>
                )
              })()}
            </Card>
          </div>
        )}
      </Popup>

      {/* 浮动添加按钮 */}
      <FloatingBubble
        style={{
          '--initial-position-bottom': '24px',
          '--initial-position-right': '24px',
          '--edge-distance': '24px',
          background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
          boxShadow: '0 12px 40px rgba(99, 102, 241, 0.4), 0 4px 16px rgba(139, 92, 246, 0.2)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          zIndex: 1000,
        }}
        onClick={handleAdd}
      >
        <Plus size={24} color="white" />
      </FloatingBubble>
    </div>
  )
}