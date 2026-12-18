-- Initial Cloudflare D1 schema for The Impossible Case
-- Tables: poll_votes (atomic reader consensus), rate_limits (privacy-preserving hourly buckets), submissions (errata & case tips)

CREATE TABLE IF NOT EXISTS poll_votes (
  issue_slug TEXT NOT NULL,
  question_id TEXT NOT NULL,
  option_key TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (issue_slug, question_id, option_key)
);

CREATE TABLE IF NOT EXISTS rate_limits (
  ip_hash TEXT NOT NULL,
  bucket TEXT NOT NULL,
  hits INTEGER NOT NULL DEFAULT 1,
  expires_at INTEGER NOT NULL,
  PRIMARY KEY (ip_hash, bucket)
);

CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('erratum', 'case_tip')),
  issue_slug TEXT,
  message TEXT NOT NULL,
  contact TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_expires_at
  ON rate_limits (expires_at);
