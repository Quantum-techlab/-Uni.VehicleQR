-- Add entry_exit column to track if vehicle is entering or leaving
ALTER TABLE scan_logs ADD COLUMN IF NOT EXISTS entry_exit TEXT DEFAULT 'unknown';

-- Create index on entry_exit for filtering
CREATE INDEX IF NOT EXISTS idx_scan_logs_entry_exit ON scan_logs(entry_exit);
