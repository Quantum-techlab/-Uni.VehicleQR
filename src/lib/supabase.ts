import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error(
    "Missing Supabase environment variables: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY"
  );
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

/**
 * Upload a buffer to Supabase Storage and return a signed URL.
 * @param bucket - bucket name
 * @param path - object path inside the bucket
 * @param buffer - Buffer content to upload
 * @param contentType - optional mime type
 */
export async function uploadBufferToSupabase(
  bucket: string,
  path: string,
  buffer: Buffer,
  contentType?: string
) {
  // ensure bucket exists server-side (assumes bucket is already created in Supabase project)
  const { error: upErr } = await supabase.storage
    .from(bucket)
    .upload(path, buffer, {
      contentType: contentType || undefined,
      upsert: true,
    });
  if (upErr) throw upErr;

  // Create a long-lived signed URL (server-side service role key required)
  // 10 years in seconds (may be limited by Supabase; adjust as needed)
  const expiresIn = 60 * 60 * 24 * 365 * 10;
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);
  if (error) throw error;
  return data.signedUrl as string;
}
