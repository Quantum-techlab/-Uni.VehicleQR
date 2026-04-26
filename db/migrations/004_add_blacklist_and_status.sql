-- Migration: Add blacklist and status fields to drivers table
-- Tracks driver/vehicle suspension and blacklist status

ALTER TABLE drivers ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'blacklisted', 'inactive'));
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS is_blacklisted BOOLEAN DEFAULT FALSE;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS blacklist_reason TEXT;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS blacklist_date TIMESTAMPTZ;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS blacklist_by TEXT; -- Admin email who blacklisted

-- Create index for faster blacklist filtering
CREATE INDEX IF NOT EXISTS idx_drivers_status ON drivers(status);
CREATE INDEX IF NOT EXISTS idx_drivers_is_blacklisted ON drivers(is_blacklisted);
