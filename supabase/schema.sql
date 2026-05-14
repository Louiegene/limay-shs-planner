-- SQL Schema for Limay SHS Planner

-- Table: lesson_plans
CREATE TABLE IF NOT EXISTS lesson_plans (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    subject TEXT NOT NULL,
    term TEXT NOT NULL, -- e.g., '1st Quarter', '2nd Quarter'
    week INTEGER NOT NULL,
    content JSONB NOT NULL, -- Stores the AI-generated plan structure
    teacher_id UUID, -- Optional: For multi-user support
    status TEXT DEFAULT 'draft' -- 'draft', 'finalized'
);

-- Table: curriculums
CREATE TABLE IF NOT EXISTS curriculums (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    subject_name TEXT UNIQUE NOT NULL,
    extracted_data JSONB NOT NULL, -- Detailed list of competencies/topics
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Table: settings
CREATE TABLE IF NOT EXISTS settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    value JSONB NOT NULL
);

-- Basic Row Level Security (RLS)
ALTER TABLE curriculums ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Allow public read/write for now (adjust for production)
CREATE POLICY "Public Access" ON curriculums FOR ALL USING (true);
CREATE POLICY "Public Access" ON lesson_plans FOR ALL USING (true);
CREATE POLICY "Public Access" ON settings FOR ALL USING (true);

-- Table: signatories
CREATE TABLE IF NOT EXISTS signatories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    title TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Update lesson_plans
ALTER TABLE lesson_plans ADD COLUMN IF NOT EXISTS signatories JSONB;

-- RLS
ALTER TABLE signatories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON signatories FOR ALL USING (true);
