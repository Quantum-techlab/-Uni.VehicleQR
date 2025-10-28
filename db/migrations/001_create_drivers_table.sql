-- Migration: create drivers table for Uni.VehicleQR
-- Run this in your Supabase SQL editor or psql

CREATE TABLE IF NOT EXISTS public.drivers (
  id uuid PRIMARY KEY,
  full_name text NOT NULL,
  nin text NOT NULL,
  phone_number text NOT NULL,
  email text NOT NULL,
  address text NOT NULL,
  vehicle_registration_number text NOT NULL UNIQUE,
  vehicle_type text NOT NULL,
  vehicle_color text NOT NULL,
  vehicle_model text NOT NULL,
  passport_photo_url text,
  qr_code_url text,
  registration_date timestamptz DEFAULT now()
);

-- optional: create index on vehicle_registration_number for faster lookups
CREATE INDEX IF NOT EXISTS idx_drivers_vehicle_reg ON public.drivers (vehicle_registration_number);
