BEGIN;
CREATE TABLE IF NOT EXISTS institutes (
  id text PRIMARY KEY,
  details jsonb NOT NULL CHECK (jsonb_typeof(details) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS app_users (
  id text PRIMARY KEY,
  email text NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('super-admin','admin','teacher','accountant','student','parent','librarian')),
  institute_id text REFERENCES institutes(id) ON DELETE CASCADE,
  active boolean NOT NULL DEFAULT true,
  profile jsonb NOT NULL CHECK (jsonb_typeof(profile) = 'object'),
  last_login timestamptz,
  CHECK ((role = 'super-admin' AND institute_id IS NULL) OR (role <> 'super-admin' AND institute_id IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS app_users_email_unique ON app_users(lower(email));
CREATE INDEX IF NOT EXISTS app_users_institute ON app_users(institute_id);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,
  user_id text NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
CREATE TABLE IF NOT EXISTS module_documents (
  scope text NOT NULL,
  module text NOT NULL,
  data jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(data) = 'object'),
  revision integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (scope, module)
);
CREATE TABLE IF NOT EXISTS exam_attempts (
  id text PRIMARY KEY,
  institute_id text NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
  exam_id text NOT NULL,
  student_id text NOT NULL,
  result jsonb NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(institute_id, exam_id, student_id)
);
CREATE TABLE IF NOT EXISTS audit_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id text,
  institute_id text,
  action text NOT NULL,
  resource text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS request_limits (
  key text PRIMARY KEY,
  count integer NOT NULL,
  resets_at timestamptz NOT NULL
);
COMMIT;
