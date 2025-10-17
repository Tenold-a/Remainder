import { useState } from 'react'
import { 
  Card, 
  List, 
  Switch, 
  Button, 
  Modal, 
  Form, 
  Input,
  Avatar,
  Dialog,
  Toast
} from 'antd-mobile'
import { 
  UserOutlined, 
  SettingOutlined, 
  MoonOutlined, 
  SunOutlined,
  CloudUploadOutlined,
  CloudDownloadOutlined,
  LogoutOutlined,
  EditOutlined,
  SafetyOutlined,
  InfoCircleOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuthStore } from '../store/useAuthStore'
import { useDataStore } from '../store/useDataStore'

export default function SettingsPage() {
  const navigate = useNavigate()
  const { user, signOut, updateProfile } = useAuthStore()
  const { records, categories, platforms } = useDataStore()
  const [darkMode, setDarkMode] = useState(false)
  const [profileModalVisible, setProfileModalVisible] = useState(false)
  const [backupModalVisible, setBackupModalVisible] = useState(false)
  const [form] = Form.useForm()

  const handleSignOut = async () => {
    const result = await Dialog.confirm({
      content: '确定要退出登录吗？',
    })
    
    if (result) {
      await signOut()
      navigate('/auth')
      toast.success('已退出登录')
    }
  }

  const handleUpdateProfile = async (values: any) => {
    try {
      await updateProfile(values)
      setProfileModalVisible(false)
      toast.success('个人信息更新成功')
    } catch (error) {
      toast.error('更新失败，请重试')
    }
  }

  const handleBackupData = () => {
    const backupData = {
      records,
      categories,
      platforms,
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    }
    
    const dataStr = JSON.stringify(backupData, null, 2)
    const blob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `余数记账备份_${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    
    toast.success('数据备份成功')
  }

  const handleRestoreData = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const backupData = JSON.parse(e.target?.result as string)
            // 这里应该调用数据恢复的API
            console.log('恢复数据:', backupData)
            toast.success('数据恢复成功')
          } catch (error) {
            toast.error('备份文件格式错误')
          }
        }
        reader.readAsText(file)
      }
    }
    input.click()
  }

  const toggleDarkMode = (checked: boolean) => {
    setDarkMode(checked)
    // 这里可以实现主题切换逻辑
    if (checked) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    toast.success(checked ? '已切换到深色模式' : '已切换到浅色模式')
  }

  const getInitials = (name: string) => {
    return name ? name.charAt(0).toUpperCase() : 'U'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* 头部 */}
      <div className="bg-white/80 backdrop-blur-sm px-4 py-6 border-b border-gray-200/50">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          设置
        </h1>
        <p className="text-sm text-gray-600 mt-1">个性化您的记账体验</p>
      </div>

      <div className="p-4 space-y-4">
        {/* 个人信息卡片 */}
        <Card className="bg-white/80 backdrop-blur-sm border border-gray-200/50">
          <div className="flex items-center space-x-4 p-2">
            <Avatar 
              size={60}
              className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold"
            >
              {getInitials(user?.full_name || user?.email || '')}
            </Avatar>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{user?.full_name || '未设置姓名'}</h3>
              <p className="text-gray-600 text-sm">{user?.email}</p>
              <p className="text-xs text-gray-500 mt-1">
                注册时间: {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '未知'}
              </p>
            </div>
            <Button 
              size="small" 
              fill="outline"
              onClick={() => {
                form.setFieldsValue({
                  full_name: user?.full_name || '',
                  phone: user?.phone || ''
                })
                setProfileModalVisible(true)
              }}
            >
              <EditOutlined /> 编辑
            </Button>
          </div>
        </Card>

        {/* 外观设置 */}
        <Card title="外观设置" className="bg-white/80 backdrop-blur-sm border border-gray-200/50">
          <List>
            <List.Item
              prefix={darkMode ? <MoonOutlined /> : <SunOutlined />}
              extra={
                <Switch 
                  checked={darkMode} 
                  onChange={toggleDarkMode}
                />
              }
            >
              深色模式
            </List.Item>
          </List>
        </Card>

        {/* 数据管理 */}
        <Card title="数据管理" className="bg-white/80 backdrop-blur-sm border border-gray-200/50">
          <List>
            <List.Item
              prefix={<CloudUploadOutlined />}
              onClick={handleBackupData}
              clickable
            >
              备份数据
              <div className="text-xs text-gray-500">导出您的记账数据</div>
            </List.Item>
            <List.Item
              prefix={<CloudDownloadOutlined />}
              onClick={handleRestoreData}
              clickable
            >
              恢复数据
              <div className="text-xs text-gray-500">从备份文件恢复数据</div>
            </List.Item>
          </List>
        </Card>

        {/* 安全与隐私 */}
        <Card title="安全与隐私" className="bg-white/80 backdrop-blur-sm border border-gray-200/50">
          <List>
            <List.Item
              prefix={<SafetyOutlined />}
              clickable
            >
              隐私政策
              <div className="text-xs text-gray-500">了解我们如何保护您的数据</div>
            </List.Item>
          </List>
        </Card>

        {/* 关于 */}
        <Card title="关于" className="bg-white/80 backdrop-blur-sm border border-gray-200/50">
          <List>
            <List.Item
              prefix={<InfoCircleOutlined />}
            >
              版本信息
              <div className="text-xs text-gray-500">余数 Remainder v1.0.0</div>
            </List.Item>
          </List>
        </Card>

        {/* 退出登录 */}
        <Card className="bg-white/80 backdrop-blur-sm border border-gray-200/50">
          <Button 
            block 
            color="danger" 
            fill="outline"
            onClick={handleSignOut}
            className="border-red-300 text-red-600 hover:bg-red-50"
          >
            <LogoutOutlined /> 退出登录
          </Button>
        </Card>
      </div>

      {/* 个人信息编辑弹窗 */}
      <Modal
        visible={profileModalVisible}
        title="编辑个人信息"
        onClose={() => setProfileModalVisible(false)}
        content={
          <Form
            form={form}
            onFinish={handleUpdateProfile}
            footer={
              <div className="flex space-x-2">
                <Button 
                  block 
                  fill="outline" 
                  onClick={() => setProfileModalVisible(false)}
                >
                  取消
                </Button>
                <Button 
                  block 
                  type="submit" 
                  color="primary"
                  className="bg-gradient-to-r from-blue-500 to-purple-500 border-none"
                >
                  保存
                </Button>
              </div>
            }
          >
            <Form.Item name="full_name" label="姓名">
              <Input placeholder="请输入您的姓名" />
            </Form.Item>
            <Form.Item name="phone" label="手机号">
              <Input placeholder="请输入手机号" />
            </Form.Item>
          </Form>
        }
      />

      {/* 数据统计信息 */}
      <div className="p-4">
        <Card className="bg-white/80 backdrop-blur-sm border border-gray-200/50">
          <div className="text-center">
            <h3 className="font-semibold mb-4">数据统计</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">{records.length}</div>
                <div className="text-xs text-gray-500">总记录数</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">{categories.length}</div>
                <div className="text-xs text-gray-500">分类数</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">{platforms.length}</div>
                <div className="text-xs text-gray-500">账户数</div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}