import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { TabBar } from 'antd-mobile'
import { 
  HomeOutlined, 
  UnorderedListOutlined, 
  PlusCircleOutlined, 
  CreditCardOutlined, 
  BarChartOutlined, 
  SettingOutlined 
} from '@ant-design/icons'

const tabs = [
  {
    key: '/',
    title: '首页',
    icon: <HomeOutlined />,
  },
  {
    key: '/records',
    title: '流水',
    icon: <UnorderedListOutlined />,
  },
  {
    key: '/input',
    title: '记账',
    icon: <PlusCircleOutlined />,
  },
  {
    key: '/platforms',
    title: '账户',
    icon: <CreditCardOutlined />,
  },
  {
    key: '/stats',
    title: '统计',
    icon: <BarChartOutlined />,
  },
  {
    key: '/settings',
    title: '设置',
    icon: <SettingOutlined />,
  },
]

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()

  const setRouteActive = (value: string) => {
    navigate(value)
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* 主内容区域 */}
      <div className="flex-1 pb-16">
        <Outlet />
      </div>
      
      {/* 底部导航栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <TabBar activeKey={location.pathname} onChange={setRouteActive}>
          {tabs.map(item => (
            <TabBar.Item key={item.key} icon={item.icon} title={item.title} />
          ))}
        </TabBar>
      </div>
    </div>
  )
}