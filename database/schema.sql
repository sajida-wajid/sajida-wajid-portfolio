-- ============================================================
-- Sajida Wajid Portfolio — database schema (PostgreSQL / Neon)
-- Run this once in the Neon SQL Editor, or with:  npm run db:setup
-- Safe to run again (idempotent): it will not delete existing inquiries.
-- Connection: use Neon's POOLED connection string (host contains
-- "-pooler") with ?sslmode=require — see README Step 2.
-- ============================================================

CREATE TABLE IF NOT EXISTS inquiries (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name         VARCHAR(80)  NOT NULL,
  email        VARCHAR(160) NOT NULL,
  project_type VARCHAR(60)  NOT NULL,
  budget       VARCHAR(30)  NOT NULL DEFAULT '',
  message      VARCHAR(2000) NOT NULL,
  status       VARCHAR(10)  NOT NULL DEFAULT 'new'
               CHECK (status IN ('new', 'read')),
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Fast "newest first" inbox listing
CREATE INDEX IF NOT EXISTS inquiries_created_at_idx
  ON inquiries (created_at DESC);

-- Fast rate-limit / duplicate checks per email
CREATE INDEX IF NOT EXISTS inquiries_email_created_idx
  ON inquiries (email, created_at DESC);

-- Fast unread count
CREATE INDEX IF NOT EXISTS inquiries_status_idx
  ON inquiries (status);

-- Fast "newest unread first" inbox views
CREATE INDEX IF NOT EXISTS inquiries_status_created_idx
  ON inquiries (status, created_at DESC);

-- Keep updated_at fresh whenever a row changes (e.g. marked read)
CREATE OR REPLACE FUNCTION set_inquiries_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS inquiries_set_updated_at ON inquiries;
CREATE TRIGGER inquiries_set_updated_at
  BEFORE UPDATE ON inquiries
  FOR EACH ROW
  EXECUTE FUNCTION set_inquiries_updated_at();
