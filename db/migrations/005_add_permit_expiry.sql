-- Migration: Add permit expiry tracking to drivers table
-- Track permit/pass validity dates and auto-renewal status

ALTER TABLE drivers ADD COLUMN IF NOT EXISTS permit_expiry_date TIMESTAMPTZ;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT FALSE;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS last_renewed_date TIMESTAMPTZ;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS renewal_reminder_sent BOOLEAN DEFAULT FALSE;

-- Create index for expiry date filtering
CREATE INDEX IF NOT EXISTS idx_drivers_permit_expiry ON drivers(permit_expiry_date);
