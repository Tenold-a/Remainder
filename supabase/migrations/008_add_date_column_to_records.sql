-- 为records表添加date列，并从transaction_date列复制数据
-- 这样可以保持代码兼容性，同时保留原有的transaction_date列

-- 添加新的date列（TIMESTAMP类型，包含时间信息）
ALTER TABLE records ADD COLUMN IF NOT EXISTS date TIMESTAMP WITH TIME ZONE;

-- 将transaction_date的数据复制到date列
-- 由于transaction_date是DATE类型，我们需要转换为TIMESTAMP
UPDATE records 
SET date = transaction_date::timestamp with time zone 
WHERE date IS NULL;

-- 为新的date列设置默认值
ALTER TABLE records ALTER COLUMN date SET DEFAULT NOW();

-- 为date列创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_records_date_timestamp ON records(date DESC);

-- 添加注释说明
COMMENT ON COLUMN records.date IS '记录的日期时间，用于前端显示和查询';
COMMENT ON COLUMN records.transaction_date IS '交易日期，保留用于兼容性';