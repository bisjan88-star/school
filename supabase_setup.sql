-- Supabase SQL: Create school_backups table with Row Level Security
-- This table stores JSON backups of school fee data, one per user/school

CREATE TABLE IF NOT EXISTS school_backups (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  backup_data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (so each school only sees its own data)
ALTER TABLE school_backups ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own backup
CREATE POLICY "Users can view own backup"
  ON school_backups FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own backup
CREATE POLICY "Users can insert own backup"
  ON school_backups FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own backup
CREATE POLICY "Users can update own backup"
  ON school_backups FOR UPDATE
  USING (auth.uid() = user_id);

-- Create index for faster lookups by user_id
CREATE INDEX IF NOT EXISTS idx_school_backups_user_id ON school_backups(user_id);

-- Comment on the table
COMMENT ON TABLE school_backups IS 'Stores JSON backup snapshots of school fee management data. Each school/user can only access their own backups via RLS.';
