CREATE TYPE user_role AS ENUM ('admin', 'developer', 'viewer');

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    role user_role NOT NULL DEFAULT 'developer',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

INSERT INTO users (name, email, role) VALUES
  ('Alice Johnson',  'alice@example.com',  'admin'),
  ('Bob Smith',      'bob@example.com',    'developer'),
  ('Carol Williams', 'carol@example.com',  'developer'),
  ('David Brown',    'david@example.com',  'viewer'),
  ('Eve Davis',      'eve@example.com',    'admin')
ON CONFLICT (email) DO NOTHING;

DO $$
BEGIN
  RAISE NOTICE 'Database initialized successfully with % users',
    (SELECT COUNT(*) FROM users);
END $$;