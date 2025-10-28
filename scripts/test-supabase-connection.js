#!/usr/bin/env node
/**
 * Test Supabase connection locally.
 * Usage: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local and run:
 *   node scripts/test-supabase-connection.js
 */

const { createClient } = require("@supabase/supabase-js");
require("dotenv").config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BUCKET = process.env.SUPABASE_BUCKET || "public";

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error(
    "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment"
  );
  process.exit(2);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

(async function main() {
  try {
    console.log("Checking Postgres connectivity (drivers table)...");
    const { data, error } = await supabase
      .from("drivers")
      .select("id")
      .limit(1);
    if (error) {
      console.error("Postgres query error:", error.message || error);
    } else {
      console.log("Postgres query OK. Rows returned:", (data || []).length);
    }

    console.log("Checking Storage connectivity (list bucket root)...");
    const { data: listData, error: listErr } = await supabase.storage
      .from(BUCKET)
      .list("", { limit: 1 });
    if (listErr) {
      console.error("Storage list error:", listErr.message || listErr);
    } else {
      console.log("Storage list OK. Items found:", (listData || []).length);
    }

    console.log("Creating a tiny test object and signed URL...");
    const testPath = `test/test-${Date.now()}.txt`;
    const buffer = Buffer.from("supabase connection test");
    const { error: uploadErr } = await supabase.storage
      .from(BUCKET)
      .upload(testPath, buffer, { upsert: true, contentType: "text/plain" });
    if (uploadErr) {
      console.error("Upload error:", uploadErr.message || uploadErr);
    } else {
      console.log("Upload OK. Creating signed URL...");
      const { data: signed, error: signedErr } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(testPath, 60);
      if (signedErr) {
        console.error("Signed URL error:", signedErr.message || signedErr);
      } else {
        console.log("Signed URL OK:", signed.signedUrl);
      }
    }

    console.log("Done. If all checks above are OK, Supabase is connected.");
    process.exit(0);
  } catch (e) {
    console.error("Unexpected error:", e);
    process.exit(1);
  }
})();
