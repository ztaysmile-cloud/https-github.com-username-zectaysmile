CREATE TABLE IF NOT EXISTS approval_records (
  id uuid PRIMARY KEY,
  creator_id text NOT NULL,
  capability text NOT NULL CHECK (capability IN (
    'provider:paid-execution',
    'content:publish',
    'wallet:transact',
    'system:configure'
  )),
  action text NOT NULL CHECK (char_length(action) BETWEEN 1 AND 120),
  payload jsonb NOT NULL,
  payload_hash char(64) NOT NULL,
  status text NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'consumed', 'expired')),
  created_by text NOT NULL,
  decided_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  decided_at timestamptz,
  consumed_at timestamptz,
  CHECK (expires_at > created_at),
  CHECK ((status IN ('approved', 'rejected', 'consumed')) = (decided_at IS NOT NULL)),
  CHECK ((status = 'consumed') = (consumed_at IS NOT NULL))
);

CREATE INDEX IF NOT EXISTS approval_records_creator_created_idx
  ON approval_records (creator_id, created_at DESC);
CREATE INDEX IF NOT EXISTS approval_records_pending_expiry_idx
  ON approval_records (creator_id, expires_at)
  WHERE status = 'pending';

CREATE TABLE IF NOT EXISTS approval_audit_events (
  id bigserial PRIMARY KEY,
  approval_id uuid NOT NULL REFERENCES approval_records(id) ON DELETE RESTRICT,
  creator_id text NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('requested', 'approved', 'rejected', 'consumed')),
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS approval_audit_events_approval_idx
  ON approval_audit_events (approval_id, created_at);
