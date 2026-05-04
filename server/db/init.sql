CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO tasks (title, description, completed)
VALUES
  ('Containerize the app', 'Run React, API, and PostgreSQL with Docker Compose.', false),
  ('Demo CRUD', 'Create, read, update, and delete tasks from the UI.', false)
ON CONFLICT DO NOTHING;
