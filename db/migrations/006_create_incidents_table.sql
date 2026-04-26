-- Migration: Create incidents table for violation tracking and reporting
-- Logs security incidents, violations, and other issues for enhanced reporting

CREATE TABLE IF NOT EXISTS incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL,
  vehicle_registration_number TEXT NOT NULL,
  incident_type TEXT NOT NULL CHECK (incident_type IN ('violation', 'accident', 'unauthorized_access', 'suspicious_activity', 'other')),
  description TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'low' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  reported_by TEXT NOT NULL,
  reported_at TIMESTAMPTZ DEFAULT NOW(),
  resolved BOOLEAN DEFAULT FALSE,
  resolution_notes TEXT,
  resolved_by TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE CASCADE
);

-- Create indexes for faster querying
CREATE INDEX IF NOT EXISTS idx_incidents_driver_id ON incidents(driver_id);
CREATE INDEX IF NOT EXISTS idx_incidents_incident_type ON incidents(incident_type);
CREATE INDEX IF NOT EXISTS idx_incidents_severity ON incidents(severity);
CREATE INDEX IF NOT EXISTS idx_incidents_reported_at ON incidents(reported_at DESC);
CREATE INDEX IF NOT EXISTS idx_incidents_resolved ON incidents(resolved);
