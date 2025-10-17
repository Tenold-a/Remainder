-- 强制应用用户注册INSERT策略
-- 先删除可能存在的策略，然后重新创建

-- 删除现有的INSERT策略（如果存在）
DROP POLICY IF EXISTS "Allow user registration" ON users;

-- 重新创建INSERT策略，允许任何人插入用户记录
CREATE POLICY "Allow user registration" ON users 
FOR INSERT 
WITH CHECK (true);

-- 确保策略生效
NOTIFY pgrst, 'reload schema';