-- Migration 001: Initial Library Members schema (Aurora PostgreSQL)
CREATE TABLE IF NOT EXISTS members (
  member_id       VARCHAR(64) PRIMARY KEY,
  tenant_prefix   VARCHAR(64) NOT NULL DEFAULT 'baseline',
  full_name       VARCHAR(160) NOT NULL,
  email           VARCHAR(160) NOT NULL,
  tier            VARCHAR(24)  NOT NULL DEFAULT 'STANDARD',
  max_loans       INTEGER      NOT NULL DEFAULT 5,
  fine_balance_cents INTEGER   NOT NULL DEFAULT 0,
  status          VARCHAR(24)  NOT NULL DEFAULT 'ACTIVE',
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_members_tenant_status ON members (tenant_prefix, status);
