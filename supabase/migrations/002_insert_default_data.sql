-- 创建默认分类模板表（不依赖用户）
CREATE TABLE default_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(50) DEFAULT 'default',
    color VARCHAR(7) DEFAULT '#1890FF',
    type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建默认平台模板表（不依赖用户）
CREATE TABLE default_platforms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('alipay', 'wechat', 'bank_card', 'credit_card', 'cash', 'other')),
    icon_url TEXT,
    color VARCHAR(7) DEFAULT '#1890FF',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 插入默认分类模板
INSERT INTO default_categories (name, icon, color, type) VALUES
-- 支出分类
('餐饮美食', 'food', '#FF7875', 'expense'),
('交通出行', 'car', '#40A9FF', 'expense'),
('购物消费', 'shopping', '#B37FEB', 'expense'),
('生活缴费', 'home', '#FFC53D', 'expense'),
('医疗健康', 'medical', '#FF9C6E', 'expense'),
('学习教育', 'book', '#95DE64', 'expense'),
-- 收入分类
('工资收入', 'salary', '#52C41A', 'income'),
('兼职收入', 'work', '#1890FF', 'income'),
('投资收益', 'investment', '#722ED1', 'income'),
('其他收入', 'other', '#13C2C2', 'income');

-- 插入默认平台模板
INSERT INTO default_platforms (name, type, icon_url, color) VALUES
('支付宝', 'alipay', '/icons/alipay.png', '#1677FF'),
('微信支付', 'wechat', '/icons/wechat.png', '#07C160'),
('银行卡', 'bank_card', '/icons/bank.png', '#722ED1'),
('信用卡', 'credit_card', '/icons/credit.png', '#F5222D'),
('现金', 'cash', '/icons/cash.png', '#52C41A');

-- 创建函数：为新用户初始化默认数据
CREATE OR REPLACE FUNCTION initialize_user_defaults(user_uuid UUID)
RETURNS VOID AS $$
BEGIN
    -- 为用户创建默认分类
    INSERT INTO categories (user_id, name, icon, color, type, is_default)
    SELECT user_uuid, name, icon, color, type, true
    FROM default_categories;
    
    -- 为用户创建默认平台
    INSERT INTO platforms (user_id, name, type, icon_url, color, is_active)
    SELECT user_uuid, name, type, icon_url, color, true
    FROM default_platforms;
END;
$$ LANGUAGE plpgsql;