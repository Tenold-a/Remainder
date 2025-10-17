-- 重新启用用户表的行级安全策略并配置正确的INSERT策略
-- 这个迁移文件将正确配置RLS策略以支持Supabase Auth用户注册

-- 首先重新启用用户表的RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 删除所有现有的策略以确保干净的状态
DROP POLICY IF EXISTS "Allow user registration" ON users;
DROP POLICY IF EXISTS "Users can view own data" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;

-- 创建正确的INSERT策略：允许任何人插入新用户记录（用于注册）
-- 这是Supabase Auth注册流程的标准做法
CREATE POLICY "Enable insert for user registration" ON users
  FOR INSERT
  WITH CHECK (true);

-- 创建SELECT策略：用户只能查看自己的数据
CREATE POLICY "Users can view own data" ON users
  FOR SELECT
  USING (auth.uid() = id);

-- 创建UPDATE策略：用户只能更新自己的数据
CREATE POLICY "Users can update own data" ON users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 创建DELETE策略：用户只能删除自己的数据
CREATE POLICY "Users can delete own data" ON users
  FOR DELETE
  USING (auth.uid() = id);

-- 通知PostgREST重新加载模式
NOTIFY pgrst, 'reload schema';