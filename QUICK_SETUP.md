# Quick Migration & Officer Setup - Copy/Paste Guide

## What to Do

### 1. Run These Migrations in Supabase SQL Editor (One at a time)

Go to: https://app.supabase.com → Your Project → SQL Editor → New Query

**Copy each block below, paste in SQL Editor, and click "Run"**

---

## MIGRATION 1️⃣

```sql
CREATE TABLE IF NOT EXISTS drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone_number TEXT,
  email TEXT,
  vehicle_registration_number TEXT NOT NULL UNIQUE,
  vehicle_model TEXT,
  vehicle_color TEXT,
  passport_photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_drivers_registration_number ON drivers(vehicle_registration_number);
CREATE INDEX IF NOT EXISTS idx_drivers_email ON drivers(email);
```

---

## MIGRATION 2️⃣

```sql
CREATE TABLE IF NOT EXISTS scan_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL,
  driver_name TEXT NOT NULL,
  vehicle_registration_number TEXT NOT NULL,
  scanned_at TIMESTAMPTZ DEFAULT NOW(),
  verified_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_scan_logs_driver_id ON scan_logs(driver_id);
CREATE INDEX IF NOT EXISTS idx_scan_logs_scanned_at ON scan_logs(scanned_at DESC);
CREATE INDEX IF NOT EXISTS idx_scan_logs_vehicle_registration ON scan_logs(vehicle_registration_number);
```

---

## MIGRATION 3️⃣

```sql
ALTER TABLE scan_logs ADD COLUMN IF NOT EXISTS entry_exit TEXT DEFAULT 'unknown' CHECK (entry_exit IN ('entering', 'leaving', 'unknown'));
CREATE INDEX IF NOT EXISTS idx_scan_logs_entry_exit ON scan_logs(entry_exit);
```

---

## MIGRATION 4️⃣

```sql
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'blacklisted', 'inactive'));
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS is_blacklisted BOOLEAN DEFAULT FALSE;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS blacklist_reason TEXT;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS blacklist_date TIMESTAMPTZ;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS blacklist_by TEXT;
CREATE INDEX IF NOT EXISTS idx_drivers_status ON drivers(status);
CREATE INDEX IF NOT EXISTS idx_drivers_is_blacklisted ON drivers(is_blacklisted);
```

---

## MIGRATION 5️⃣

```sql
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS permit_expiry_date TIMESTAMPTZ;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT FALSE;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS last_renewed_date TIMESTAMPTZ;
ALTER TABLE drivers ADD COLUMN IF NOT EXISTS renewal_reminder_sent BOOLEAN DEFAULT FALSE;
CREATE INDEX IF NOT EXISTS idx_drivers_permit_expiry ON drivers(permit_expiry_date);
```

---

## MIGRATION 6️⃣

```sql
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
CREATE INDEX IF NOT EXISTS idx_incidents_driver_id ON incidents(driver_id);
CREATE INDEX IF NOT EXISTS idx_incidents_incident_type ON incidents(incident_type);
CREATE INDEX IF NOT EXISTS idx_incidents_severity ON incidents(severity);
CREATE INDEX IF NOT EXISTS idx_incidents_reported_at ON incidents(reported_at DESC);
CREATE INDEX IF NOT EXISTS idx_incidents_resolved ON incidents(resolved);
```

---

## MIGRATION 7️⃣

```sql
CREATE TABLE IF NOT EXISTS officers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone_number TEXT,
  station TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_login TIMESTAMPTZ,
  password_reset_required BOOLEAN DEFAULT FALSE
);
CREATE INDEX IF NOT EXISTS idx_officers_email ON officers(email);
CREATE INDEX IF NOT EXISTS idx_officers_status ON officers(status);
CREATE INDEX IF NOT EXISTS idx_officers_station ON officers(station);
```

---

## MIGRATION 8️⃣

```sql
ALTER TABLE scan_logs ADD COLUMN IF NOT EXISTS officer_id UUID;
ALTER TABLE scan_logs ADD COLUMN IF NOT EXISTS officer_name TEXT;
ALTER TABLE scan_logs ADD COLUMN IF NOT EXISTS officer_station TEXT;

-- Drop constraint if it exists, then recreate it
DO $$
BEGIN
  BEGIN
    ALTER TABLE scan_logs DROP CONSTRAINT IF EXISTS fk_scan_logs_officer;
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;

  ALTER TABLE scan_logs ADD CONSTRAINT fk_scan_logs_officer FOREIGN KEY (officer_id) REFERENCES officers(id) ON DELETE SET NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_scan_logs_officer_id ON scan_logs(officer_id);
CREATE INDEX IF NOT EXISTS idx_scan_logs_officer_station ON scan_logs(officer_station);
```

---

## MIGRATION 9️⃣

```sql
ALTER TABLE officers DROP COLUMN IF EXISTS password_hash;
```

---

## ✅ ALL DONE WITH MIGRATIONS!

---

## 2. Create Admin Account

1. Go to Supabase → Authentication → Users
2. Click **Add user**
3. Email: `admin@unilorin.edu.ng`
4. Password: (anything you want)
5. ✅ Check **Auto confirm user**
6. Click **Save**

---

## 3. Create Officers from Admin Page (FULLY AUTOMATED ✨)

1. Login to: `http://localhost:3000/login`
   - Tab: **Admin**
   - Email: `admin@unilorin.edu.ng`
   - Password: (the one you created)

2. Click **Manage Officers** in sidebar

3. Click **+ Add New Officer**

4. Fill in:
   - Email: `officer1@unilorin.edu.ng`
   - Full Name: `Security Officer 1`
   - Password: `anypassword123` (officer will login with this)
   - Phone: (optional)
   - Station: `Main Gate` (optional)

5. Click **Create Officer**

✅ **DONE!** Officer is now created and can login immediately with their email/password!

---

## 4. Test Officer Login

1. Go to: `http://localhost:3000/login`
2. Select **Officer** tab
3. Email: `officer1@unilorin.edu.ng`
4. Password: (the password you set above)
5. Should see scanning dashboard ✅

---

## Tested & Working Flow

```
Admin Page → + Add Officer → Enter Email/Password/Info
    ↓
API Creates User in Supabase Auth
    ↓
API Creates Officer Record in Database
    ↓
Officer Can Login Immediately with Credentials
    ↓
Officer Scans QR Codes
```

**NO MANUAL SUPABASE USER CREATION NEEDED!** 🎉

All done! You're ready to go!
