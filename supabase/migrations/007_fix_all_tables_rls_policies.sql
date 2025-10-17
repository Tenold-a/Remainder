-- 修复所有表的行级安全策略
-- 确保用户可以创建和管理自己的数据，同时保持数据安全性

-- ===== CATEGORIES 表 RLS 策略 =====

-- 删除现有的 categories 表策略
DROP POLICY IF EXISTS "Users can view own categories" ON categories;
DROP POLICY IF EXISTS "Users can insert own categories" ON categories;
DROP POLICY IF EXISTS "Users can update own categories" ON categories;
DROP POLICY IF EXISTS "Users can delete own categories" ON categories;

-- 创建 categories 表的 RLS 策略
-- INSERT: 用户可以创建自己的分类
CREATE POLICY "Users can insert own categories" ON categories
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- SELECT: 用户只能查看自己的分类
CREATE POLICY "Users can view own categories" ON categories
  FOR SELECT
  USING (auth.uid() = user_id);

-- UPDATE: 用户只能更新自己的分类
CREATE POLICY "Users can update own categories" ON categories
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- DELETE: 用户只能删除自己的分类
CREATE POLICY "Users can delete own categories" ON categories
  FOR DELETE
  USING (auth.uid() = user_id);

-- ===== PLATFORMS 表 RLS 策略 =====

-- 删除现有的 platforms 表策略
DROP POLICY IF EXISTS "Users can view own platforms" ON platforms;
DROP POLICY IF EXISTS "Users can insert own platforms" ON platforms;
DROP POLICY IF EXISTS "Users can update own platforms" ON platforms;
DROP POLICY IF EXISTS "Users can delete own platforms" ON platforms;

-- 创建 platforms 表的 RLS 策略
-- INSERT: 用户可以创建自己的平台
CREATE POLICY "Users can insert own platforms" ON platforms
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- SELECT: 用户只能查看自己的平台
CREATE POLICY "Users can view own platforms" ON platforms
  FOR SELECT
  USING (auth.uid() = user_id);

-- UPDATE: 用户只能更新自己的平台
CREATE POLICY "Users can update own platforms" ON platforms
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- DELETE: 用户只能删除自己的平台
CREATE POLICY "Users can delete own platforms" ON platforms
  FOR DELETE
  USING (auth.uid() = user_id);

-- ===== RECORDS 表 RLS 策略 =====

-- 删除现有的 records 表策略
DROP POLICY IF EXISTS "Users can view own records" ON records;
DROP POLICY IF EXISTS "Users can insert own records" ON records;
DROP POLICY IF EXISTS "Users can update own records" ON records;
DROP POLICY IF EXISTS "Users can delete own records" ON records;

-- 创建 records 表的 RLS 策略
-- INSERT: 用户可以创建自己的记录
CREATE POLICY "Users can insert own records" ON records
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- SELECT: 用户只能查看自己的记录
CREATE POLICY "Users can view own records" ON records
  FOR SELECT
  USING (auth.uid() = user_id);

-- UPDATE: 用户只能更新自己的记录
CREATE POLICY "Users can update own records" ON records
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- DELETE: 用户只能删除自己的记录
CREATE POLICY "Users can delete own records" ON records
  FOR DELETE
  USING (auth.uid() = user_id);

-- 通知 PostgREST 重新加载模式
NOTIFY pgrst, 'reload schema';