-- 修复用户注册时的行级安全策略问题
-- 添加允许用户注册的INSERT策略

CREATE POLICY "Allow user registration" ON users FOR INSERT WITH CHECK (true);