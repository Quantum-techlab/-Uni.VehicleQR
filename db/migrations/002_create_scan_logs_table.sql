-- Create scan_logs table for tracking QR code scans
CREATE TABLE IF NOT EXISTS scan_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL,
  driver_name TEXT NOT NULL,
  vehicle_registration_number TEXT NOT NULL,
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  verified_by TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Verified',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on driver_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_scan_logs_driver_id ON scan_logs(driver_id);

-- Create index on scanned_at for sorting
CREATE INDEX IF NOT EXISTS idx_scan_logs_scanned_at ON scan_logs(scanned_at DESC);
