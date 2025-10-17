-- 增加颜色字段长度限制
-- 将 categories 和 platforms 表的 color 字段从 VARCHAR(7) 增加到 VARCHAR(20)
-- 以支持更长的颜色值或颜色名称

-- 修改 categories 表的 color 字段
ALTER TABLE categories 
ALTER COLUMN color TYPE VARCHAR(20);

-- 修改 platforms 表的 color 字段
ALTER TABLE platforms 
ALTER COLUMN color TYPE VARCHAR(20);