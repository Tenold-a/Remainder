import { useState, useRef, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { 
  Card, 
  Form, 
  Input, 
  Button, 
  Selector, 
  DatePicker, 
  ImageUploader,
  TextArea,
  Tabs,
  List,
  Modal
} from 'antd-mobile'
import { 
  CameraOutlined, 
  MessageOutlined, 
  EditOutlined,
  SendOutlined,
  RobotOutlined,
  UserOutlined
} from '@ant-design/icons'
import { toast } from 'sonner'
import { format } from 'date-fns'
import Tesseract from 'tesseract.js'
import { useDataStore } from '../store/useDataStore'
import { useAuthStore } from '../store/useAuthStore'
import type { AIDialogMessage, OCRResult, AIAnalysisResult } from '../types'

export default function InputPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const mode = searchParams.get('mode') || 'manual'
  const editId = searchParams.get('edit')
  
  const { user } = useAuthStore()
  const { categories, platforms, createRecord, updateRecord, records } = useDataStore()
  
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [ocrLoading, setOcrLoading] = useState(false)
  const [aiMessages, setAiMessages] = useState<AIDialogMessage[]>([])
  const [aiInput, setAiInput] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 如果是编辑模式，加载现有记录
  useEffect(() => {
    if (editId) {
      const record = records.find(r => r.id === editId)
      if (record) {
        form.setFieldsValue({
          type: record.type,
          category_id: record.category_id,
          platform_id: record.platform_id,
          amount: record.amount,
          description: record.description,
          date: new Date(record.transaction_date),
        })
      }
    }
  }, [editId, records, form])

  const handleSubmit = async (values: any) => {
    setLoading(true)
    try {
      const recordData = {
        user_id: user!.id,
        type: values.type,
        category_id: values.category_id,
        platform_id: values.platform_id,
        amount: parseFloat(values.amount),
        description: values.description || null,
        transaction_date: format(values.date, 'yyyy-MM-dd'),
      }

      if (editId) {
        await updateRecord(editId, recordData)
        toast.success('更新成功')
      } else {
        await createRecord(recordData)
        toast.success('记账成功')
      }
      
      navigate('/records')
    } catch (error: any) {
      toast.error(error.message || '操作失败')
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (file: File) => {
    setOcrLoading(true)
    try {
      const { data: { text } } = await Tesseract.recognize(file, 'chi_sim+eng', {
        logger: m => console.log(m)
      })
      
      const ocrResult = parseOCRText(text)
      
      if (ocrResult.amount) {
        form.setFieldValue('amount', ocrResult.amount)
      }
      if (ocrResult.description) {
        form.setFieldValue('description', ocrResult.description)
      }
      
      toast.success(`识别完成，置信度: ${(ocrResult.confidence * 100).toFixed(1)}%`)
    } catch (error) {
      toast.error('图片识别失败')
    } finally {
      setOcrLoading(false)
    }
  }

  const parseOCRText = (text: string): OCRResult => {
    // 简单的OCR文本解析逻辑
    const amountMatch = text.match(/[\d,]+\.?\d*/g)
    const amount = amountMatch ? parseFloat(amountMatch[0].replace(/,/g, '')) : undefined
    
    return {
      text,
      confidence: 0.8, // 模拟置信度
      amount,
      description: text.slice(0, 50), // 取前50个字符作为描述
    }
  }

  const handleAIChat = async () => {
    if (!aiInput.trim()) return

    const userMessage: AIDialogMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: aiInput,
      timestamp: new Date().toISOString(),
    }

    setAiMessages(prev => [...prev, userMessage])
    setAiInput('')
    setAiLoading(true)

    try {
      // 模拟AI分析
      const analysis = await simulateAIAnalysis(aiInput)
      
      const aiMessage: AIDialogMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `我帮您分析了这笔记录：\n\n💰 金额：¥${analysis.amount}\n📝 类型：${analysis.type === 'income' ? '收入' : '支出'}\n🏷️ 分类：${analysis.category}\n📄 描述：${analysis.description}\n\n置信度：${(analysis.confidence * 100).toFixed(1)}%`,
        timestamp: new Date().toISOString(),
      }

      setAiMessages(prev => [...prev, aiMessage])

      // 自动填充表单
      const matchedCategory = categories.find(cat => 
        cat.name.includes(analysis.category) || analysis.category.includes(cat.name)
      )

      if (matchedCategory) {
        form.setFieldsValue({
          type: analysis.type,
          category_id: matchedCategory.id,
          amount: analysis.amount,
          description: analysis.description,
        })
      }

    } catch (error) {
      const errorMessage: AIDialogMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '抱歉，我无法理解您的输入，请尝试更详细的描述。',
        timestamp: new Date().toISOString(),
      }
      setAiMessages(prev => [...prev, errorMessage])
    } finally {
      setAiLoading(false)
    }
  }

  const simulateAIAnalysis = async (input: string): Promise<AIAnalysisResult> => {
    // 模拟AI分析延迟
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 简单的关键词匹配逻辑
    const amountMatch = input.match(/(\d+(?:\.\d+)?)/g)
    const amount = amountMatch ? parseFloat(amountMatch[0]) : 0

    let type: 'income' | 'expense' = 'expense'
    let category = '其他'

    // 收入关键词
    if (/工资|薪水|奖金|收入|转账收入/.test(input)) {
      type = 'income'
      category = '工资'
    }
    // 支出关键词
    else if (/吃饭|餐厅|外卖|午餐|晚餐/.test(input)) {
      category = '餐饮'
    } else if (/打车|地铁|公交|交通/.test(input)) {
      category = '交通'
    } else if (/购物|买|商场/.test(input)) {
      category = '购物'
    }

    return {
      amount,
      type,
      category,
      description: input,
      confidence: 0.85,
    }
  }

  const renderManualInput = () => (
    <Card className="bg-white/80 backdrop-blur-sm border border-gray-200/50">
      <Form
        form={form}
        onFinish={handleSubmit}
        initialValues={{
          type: 'expense',
          date: new Date(),
        }}
        footer={
          <Button 
            block 
            type="submit" 
            color="primary" 
            size="large"
            loading={loading}
            className="bg-gradient-to-r from-blue-500 to-purple-600 border-none"
          >
            {editId ? '更新记录' : '确认记账'}
          </Button>
        }
      >
        <Form.Item name="type" label="类型" rules={[{ required: true }]}>
          <Selector
            options={[
              { label: '💸 支出', value: 'expense' },
              { label: '💰 收入', value: 'income' },
            ]}
          />
        </Form.Item>

        <Form.Item name="category_id" label="分类" rules={[{ required: true }]}>
          <Selector
            options={categories.map(cat => ({
              label: `${cat.icon} ${cat.name}`,
              value: cat.id,
            }))}
          />
        </Form.Item>

        <Form.Item name="platform_id" label="账户" rules={[{ required: true }]}>
          <Selector
            options={platforms.map(platform => ({
              label: `${platform.icon} ${platform.name}`,
              value: platform.id,
            }))}
          />
        </Form.Item>

        <Form.Item name="amount" label="金额" rules={[{ required: true }]}>
          <Input type="number" placeholder="0.00" />
        </Form.Item>

        <Form.Item name="description" label="备注">
          <TextArea placeholder="添加备注..." rows={2} />
        </Form.Item>

        <Form.Item name="date" label="日期" rules={[{ required: true }]}>
          <DatePicker />
        </Form.Item>
      </Form>
    </Card>
  )

  const renderOCRInput = () => (
    <div className="space-y-4">
      <Card className="bg-white/80 backdrop-blur-sm border border-gray-200/50">
        <div className="text-center py-8">
          <CameraOutlined className="text-6xl text-gray-400 mb-4" />
          <h3 className="text-lg font-medium mb-2">拍照识别</h3>
          <p className="text-gray-600 mb-4">拍摄收据或账单，自动识别金额和内容</p>
          
          <ImageUploader
            upload={async (file) => {
              await handleImageUpload(file)
              return { url: URL.createObjectURL(file) }
            }}
            maxCount={1}
          >
            <Button 
              color="primary" 
              size="large"
              loading={ocrLoading}
              className="bg-gradient-to-r from-green-500 to-blue-500 border-none"
            >
              {ocrLoading ? '识别中...' : '选择图片'}
            </Button>
          </ImageUploader>
        </div>
      </Card>

      {renderManualInput()}
    </div>
  )

  const renderAIInput = () => (
    <div className="space-y-4">
      <Card className="bg-white/80 backdrop-blur-sm border border-gray-200/50">
        <div className="text-center py-4 mb-4">
          <RobotOutlined className="text-4xl text-purple-500 mb-2" />
          <h3 className="text-lg font-medium">AI 智能记账</h3>
          <p className="text-gray-600 text-sm">告诉我您的消费情况，我来帮您记账</p>
        </div>

        <div className="h-64 overflow-y-auto mb-4 p-3 bg-gray-50 rounded-lg">
          {aiMessages.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <MessageOutlined className="text-3xl mb-2" />
              <p>开始对话吧！</p>
              <p className="text-sm">例如："今天午餐花了25元"</p>
            </div>
          ) : (
            <div className="space-y-3">
              {aiMessages.map(message => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-xs px-3 py-2 rounded-lg ${
                    message.role === 'user' 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-white border border-gray-200'
                  }`}>
                    <div className="flex items-start space-x-2">
                      {message.role === 'assistant' && (
                        <RobotOutlined className="text-purple-500 mt-1" />
                      )}
                      {message.role === 'user' && (
                        <UserOutlined className="text-white mt-1" />
                      )}
                      <div className="flex-1">
                        <p className="text-sm whitespace-pre-line">{message.content}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {format(new Date(message.timestamp), 'HH:mm')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex space-x-2">
          <Input
            value={aiInput}
            onChange={setAiInput}
            placeholder="描述您的消费..."
            onEnterPress={handleAIChat}
          />
          <Button 
            color="primary" 
            onClick={handleAIChat}
            loading={aiLoading}
            className="bg-gradient-to-r from-purple-500 to-pink-500 border-none"
          >
            <SendOutlined />
          </Button>
        </div>
      </Card>

      {renderManualInput()}
    </div>
  )

  const tabs = [
    { key: 'manual', title: '手动记账', icon: <EditOutlined /> },
    { key: 'ocr', title: '拍照识别', icon: <CameraOutlined /> },
    { key: 'ai', title: 'AI记账', icon: <MessageOutlined /> },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* 头部 */}
      <div className="bg-white/80 backdrop-blur-sm px-4 py-4 border-b border-gray-200/50">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {editId ? '编辑记录' : '智能记账'}
          </h1>
          <Button 
            fill="none" 
            size="small"
            onClick={() => navigate(-1)}
          >
            取消
          </Button>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-4">
        <Tabs activeKey={mode} onChange={(key) => navigate(`/input?mode=${key}`)}>
          {tabs.map(tab => (
            <Tabs.Tab title={tab.title} key={tab.key}>
              {tab.key === 'manual' && renderManualInput()}
              {tab.key === 'ocr' && renderOCRInput()}
              {tab.key === 'ai' && renderAIInput()}
            </Tabs.Tab>
          ))}
        </Tabs>
      </div>
    </div>
  )
}