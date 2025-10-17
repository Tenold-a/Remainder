// 图表颜色配置
export const chartColors = {
  // 主要颜色方案 - 更丰富的渐变色
  primary: [
    '#6366F1', // 靛蓝
    '#8B5CF6', // 紫色
    '#A855F7', // 紫罗兰
    '#EC4899', // 粉红
    '#F97316', // 橙色
    '#EAB308', // 黄色
    '#22C55E', // 绿色
    '#06B6D4', // 青色
    '#3B82F6', // 蓝色
    '#F59E0B', // 琥珀色
    '#EF4444', // 红色
    '#10B981', // 翠绿
  ],
  
  // 收入相关颜色（绿色系）
  income: [
    '#10B981', // 翠绿
    '#059669', // 深绿
    '#34D399', // 浅绿
    '#6EE7B7', // 薄荷绿
  ],
  
  // 支出相关颜色（红色系）
  expense: [
    '#EF4444', // 红色
    '#DC2626', // 深红
    '#F87171', // 浅红
    '#FCA5A5', // 粉红
  ],
  
  // 趋势分析颜色
  trend: {
    income: '#10B981',
    expense: '#EF4444',
    balance: '#6366F1',
  },
  
  // 账户类型颜色
  platform: {
    cash: '#F59E0B',
    bank_card: '#3B82F6',
    credit_card: '#8B5CF6',
    alipay: '#1890FF',
    wechat: '#52C41A',
    other: '#6B7280',
  },
}

// 图表样式配置
export const chartStyles = {
  // 通用样式
  common: {
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: '12px',
    fontWeight: '500',
  },
  
  // 工具提示样式
  tooltip: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)', // 提高不透明度
    border: '1px solid rgba(0, 0, 0, 0.1)',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    padding: '8px 12px',
    fontSize: '13px',
    fontWeight: '500',
    color: '#1F2937',
    backdropFilter: 'blur(8px)',
  },
  
  // 图例样式
  legend: {
    fontSize: '12px',
    fontWeight: '500',
    color: '#6B7280',
    spacing: 16,
    iconSize: 8,
    borderRadius: '50%',
  },
  
  // 网格线样式
  grid: {
    stroke: '#F3F4F6',
    strokeWidth: 1,
    strokeDasharray: '3 3',
  },
  
  // 坐标轴样式
  axis: {
    stroke: '#E5E7EB',
    fontSize: '11px',
    fontWeight: '400',
    color: '#9CA3AF',
  },
}

// 为不同图表类型生成颜色
export const getChartColors = (type: 'donut' | 'bar' | 'area' | 'line', count: number = 8) => {
  switch (type) {
    case 'donut':
      return chartColors.primary.slice(0, count)
    case 'bar':
      return [chartColors.trend.income, chartColors.trend.expense]
    case 'area':
    case 'line':
      return chartColors.primary.slice(0, count)
    default:
      return chartColors.primary.slice(0, count)
  }
}

// 生成渐变色
export const generateGradient = (color: string, opacity: number = 0.1) => {
  return `linear-gradient(135deg, ${color}${Math.round(opacity * 255).toString(16).