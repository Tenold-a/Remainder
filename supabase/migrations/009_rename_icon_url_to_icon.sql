-- 重命名platforms表中的icon_url列为icon
-- 这是为了修复代码中使用icon字段但数据库中是icon_url字段的不匹配问题

ALTER TABLE platforms 
RENAME COLUMN icon_url TO icon;

-- 更新现有数据，将空的icon值设置为默认图标
UPDATE platforms 
SET icon = CASE 
  WHEN type = 'cash' THEN '💵'
  WHEN type = 'bank_card' THEN '💳'
  WHEN type = 'credit_card' THEN '💎'
  WHEN type = 'alipay' THEN '🅰️'
  WHEN type = 'wechat' THEN '💚'
  WHEN type = 'other' THEN '💰'
  ELSE '💰'
END
WHERE icon IS NULL OR icon = '';

-- 确保icon字段不为空
ALTER TABLE platforms 
ALTER COLUMN icon SET NOT NULL;