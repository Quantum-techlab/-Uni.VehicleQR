-- Migration: Update officers table for Supabase Auth integration
-- Remove password_hash as passwords are now managed by Supabase Auth

ALTER TABLE officers DROP COLUMN IF EXISTS password_hash;

-- Ensure the id column matches Supabase Auth user IDs
-- The id will be populated when creating officers via the API
