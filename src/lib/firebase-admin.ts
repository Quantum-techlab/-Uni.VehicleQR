// Firebase Admin helper stub
// Project has migrated server-side DB/storage to Supabase.
// Keep this stub so any accidental server import gets a clear error instead of trying
// to initialize the Firebase Admin SDK.

export function getAdminDb(): never {
  throw new Error(
    'Firebase Admin is not used on the server. The project has migrated server-side DB/storage to Supabase. Use Supabase helpers instead.'
  );
}

export function getAdminStorage(): never {
  throw new Error(
    'Firebase Admin storage is not available on the server. Use Supabase storage (see src/lib/supabase.ts) for uploads.'
  );
}
