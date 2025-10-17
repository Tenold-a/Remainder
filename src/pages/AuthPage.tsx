import { useState } from 'react'
import { Button, Form, Input, Tabs } from 'antd-mobile'
import { toast } from 'sonner'
import { useAuthStore } from '../store/useAuthStore'

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState('signin')
  const [loading, setLoading] = useState(false)
  const { signIn, signUp } = useAuthStore()
  
  // 添加表单实例
  const [signInForm] = Form.useForm()
  const [signUpForm] = Form.useForm()

  const handleSignIn = async (values: { email: string; password: string }) => {
    setLoading(true)
    try {
      await signIn(values.email, values.password)
      toast.success('登录成功')
    } catch (error: any) {
      toast.error(error.message || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSignUp = async (values: { email: string; password: string; name?: string }) => {
    setLoading(true)
    try {
      await signUp(values.email, values.password, values.name)
      toast.success('注册成功')
    } catch (error: any) {
      toast.error(error.message || '注册失败')
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    {
      key: 'signin',
      title: '登录',
    },
    {
      key: 'signup',
      title: '注册',
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            余数 Remainder
          </h1>
          <p className="text-gray-600">精准记录，智能分析</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6">
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            {tabs.map(tab => (
              <Tabs.Tab title={tab.title} key={tab.key}>
                {tab.key === 'signin' ? (
                  <Form
                    form={signInForm}
                    onFinish={handleSignIn}
                    footer={
                      <Button
                        block
                        type="submit"
                        color="primary"
                        size="large"
                        loading={loading}
                        className="mt-4"
                      >
                        登录
                      </Button>
                    }
                  >
                    <Form.Item
                      name="email"
                      label="邮箱"
                      rules={[
                        { required: true, message: '请输入邮箱' },
                        { type: 'email', message: '请输入有效的邮箱地址' },
                      ]}
                    >
                      <Input placeholder="请输入邮箱" />
                    </Form.Item>
                    <Form.Item
                      name="password"
                      label="密码"
                      rules={[
                        { required: true, message: '请输入密码' },
                        { min: 6, message: '密码至少6位' },
                      ]}
                    >
                      <Input type="password" placeholder="请输入密码" />
                    </Form.Item>
                  </Form>
                ) : (
                  <Form
                    form={signUpForm}
                    onFinish={handleSignUp}
                    footer={
                      <Button
                        block
                        type="submit"
                        color="primary"
                        size="large"
                        loading={loading}
                        className="mt-4"
                      >
                        注册
                      </Button>
                    }
                  >
                    <Form.Item
                      name="name"
                      label="姓名"
                      rules={[{ required: true, message: '请输入姓名' }]}
                    >
                      <Input placeholder="请输入姓名" />
                    </Form.Item>
                    <Form.Item
                      name="email"
                      label="邮箱"
                      rules={[
                        { required: true, message: '请输入邮箱' },
                        { type: 'email', message: '请输入有效的邮箱地址' },
                      ]}
                    >
                      <Input placeholder="请输入邮箱" />
                    </Form.Item>
                    <Form.Item
                      name="password"
                      label="密码"
                      rules={[
                        { required: true, message: '请输入密码' },
                        { min: 6, message: '密码至少6位' },
                      ]}
                    >
                      <Input type="password" placeholder="请输入密码" />
                    </Form.Item>
                  </Form>
                )}
              </Tabs.Tab>
            ))}
          </Tabs>
        </div>

        <div className="text-center mt-6 text-sm text-gray-500">
          <p>使用智能记账，轻松管理您的财务</p>
        </div>
      </div>
    </div>
  )
}