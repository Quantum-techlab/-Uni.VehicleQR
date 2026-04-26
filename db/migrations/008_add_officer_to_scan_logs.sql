-- Migration: Add officer_id to scan_logs for tracking which officer made the scan

ALTER TABLE scan_logs ADD COLUMN IF NOT EXISTS officer_id UUID;
ALTER TABLE scan_logs ADD COLUMN IF NOT EXISTS officer_name TEXT;
ALTER TABLE scan_logs ADD COLUMN IF NOT EXISTS officer_station TEXT;

-- Add foreign key constraint safely (drop if exists first)
DO $$
BEGIN
  BEGIN
    ALTER TABLE scan_logs DROP CONSTRAINT IF EXISTS fk_scan_logs_officer;
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
  
  ALTER TABLE scan_logs ADD CONSTRAINT fk_scan_logs_officer FOREIGN KEY (officer_id) REFERENCES officers(id) ON DELETE SET NULL;
END $$;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_scan_logs_officer_id ON scan_logs(officer_id);
CREATE INDEX IF NOT EXISTS idx_scan_logs_officer_station ON scan_logs(officer_station);
