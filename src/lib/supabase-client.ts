"use client";

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let _supabaseClient: any = null;

function initializeSupabaseClient() {
  if (_supabaseClient) return _supabaseClient;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      "Missing Supabase environment variables: NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Please set these in your environment.",
    );
  }

  _supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });

  return _supabaseClient;
}

export const supabaseClient = new Proxy(
  {},
  {
    get(_, prop: string) {
      const client = initializeSupabaseClient();
      return (client as any)[prop];
    },
  },
);

export type AuthUser = typeof supabaseClient.auth.getUser;
