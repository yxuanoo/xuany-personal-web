-- 创建 checkins 表的 SQL 脚本
-- 在 Supabase SQL Editor 中执行

-- 如果表已存在，先删除（注意：会清空数据）
-- DROP TABLE IF EXISTS checkins;

CREATE TABLE checkins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  outfit_image TEXT,
  outfit_id UUID,
  mood TEXT,
  activities JSONB DEFAULT '[]'::jsonb,
  diary TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  
  -- 确保每个用户每天只能有一条打卡记录
  UNIQUE(user_id, date)
);

-- 启用行级安全策略（RLS）
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;

-- 创建策略：用户只能查看和修改自己的打卡记录
CREATE POLICY "Users can view their own checkins" 
  ON checkins FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own checkins" 
  ON checkins FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own checkins" 
  ON checkins FOR UPDATE 
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own checkins" 
  ON checkins FOR DELETE 
  USING (auth.uid() = user_id);

-- 创建索引，提高查询效率
CREATE INDEX idx_checkins_user_id ON checkins(user_id);
CREATE INDEX idx_checkins_date ON checkins(date);
CREATE INDEX idx_checkins_user_date ON checkins(user_id, date);
