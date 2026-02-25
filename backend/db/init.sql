CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Seed some standard users
INSERT INTO users (email, role) VALUES 
  ('candidate@demo.com', 'candidate'),
  ('evaluator@demo.com', 'evaluator'),
  ('admin@demo.com', 'admin')
ON CONFLICT (email) DO NOTHING;
