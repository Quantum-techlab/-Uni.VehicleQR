import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Configure fetch for Node.js environment (fixes Next.js server-side fetch issues)
const customFetch = (url: RequestInfo | URL, init?: RequestInit) => {
  // In development, Next.js sometimes has issues with undici fetch
  // Force Node.js to use a more compatible fetch implementation
  return fetch(url, {
    ...init,
    // @ts-ignore - Next.js specific workaround
    agent: undefined,
  });
};

// Lazy-init pattern: avoid throwing at module import time so builds (which run without
// runtime env vars on some platforms) don't fail. The real client is created on first use
// and will throw a clear error if required env vars are missing at runtime.
let _supabase: ReturnType<typeof createClient> | null = null;

function createSupabaseClient() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "Missing Supabase environment variables: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY"
    );
  }

  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
    global: {
      fetch: customFetch,
    },
  });
}

export function getSupabaseClient() {
  if (!_supabase) {
    _supabase = createSupabaseClient();
  }
  return _supabase;
}

// Export a transparent proxy named `supabase` so existing imports that call
// `supabase.from(...)` continue to work without edits. The proxy forwards
// property access to the real client (initializing it on first access).
export const supabase: any = new Proxy(
  {},
  {
    get(_, prop: string) {
      const client = getSupabaseClient();
      // @ts-ignore
      const value = client[prop];
      if (typeof value === "function") return value.bind(client);
      return value;
    },
    // allow setting properties if needed
    set(_, prop: string, val) {
      const client = getSupabaseClient();
      // @ts-ignore
      client[prop] = val;
      return true;
    },
  }
);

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
  try {
    console.log(`[Supabase] Uploading to bucket: ${bucket}, path: ${path}`);
    
    // ensure bucket exists server-side (assumes bucket is already created in Supabase project)
    const { error: upErr } = await supabase.storage
      .from(bucket)
      .upload(path, buffer, {
        contentType: contentType || undefined,
        upsert: true,
      });
    
    if (upErr) {
      console.error('[Supabase] Upload error:', upErr);
      throw new Error(`Failed to upload to Supabase Storage: ${upErr.message}`);
    }

    console.log('[Supabase] Upload successful, creating signed URL...');
    
    // Create a long-lived signed URL (server-side service role key required)
    // 10 years in seconds (may be limited by Supabase; adjust as needed)
    const expiresIn = 60 * 60 * 24 * 365 * 10;
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresIn);
    
    if (error) {
      console.error('[Supabase] Signed URL error:', error);
      throw new Error(`Failed to create signed URL: ${error.message}`);
    }
    
    console.log('[Supabase] Signed URL created successfully');
    return data.signedUrl as string;
  } catch (err: any) {
    console.error('[Supabase] uploadBufferToSupabase failed:', err);
    throw err;
  }
}
