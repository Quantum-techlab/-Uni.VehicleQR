Supabase setup for Uni.VehicleQR

This project has been migrated to use Supabase Postgres (for driver records) and Supabase Storage (for passport photos and QR images) on the server side.

Important

- Do NOT commit secrets into the repository. Use `.env.local` (which is gitignored by default in Next apps).
- The server code expects the Supabase service role key (privileged) for storage uploads and creating signed URLs.

Required environment variables (create `.env.local` at project root)

SUPABASE_URL

- Example: https://htdfiwsbltibdkhjtikh.supabase.co
  SUPABASE_SERVICE_ROLE_KEY
- This must be the Service Role (server-only) key from your Supabase project settings → API → Service key.
  SUPABASE_BUCKET
- The storage bucket name to use for uploads. Default used in code: `public`.

Steps to prepare your Supabase project

1. Create a bucket for uploads

   - Open Supabase Dashboard → Storage → Buckets
   - Create (or confirm) a bucket. In this project the default expected bucket name is `vehicleQrBucket`.
     If you prefer a different name, set `SUPABASE_BUCKET` in `.env.local` accordingly.
   - Create folders (or just upload paths) inside the bucket used by the code. The default folder names are:
     - `passport` (for passport photos)
     - `QRcode` (for generated QR images)
       If you prefer different folder names, set `SUPABASE_PASSPORT_FOLDER` and `SUPABASE_QR_FOLDER` in `.env.local`.
   - Recommended: keep the bucket private; the code uses signed URLs for read access.

2. Create the `drivers` table

   - Open Supabase Dashboard → SQL → New query
   - Paste the contents of `db/migrations/001_create_drivers_table.sql` and run it.
   - Alternatively run the migration via psql using your direct connection string.

3. Add environment variables locally (example `.env.local`)
   - Copy `.env.local.example` to `.env.local` and fill values.
   - Example (do NOT copy these into version control):

SUPABASE_URL=https://htdfiwsbltibdkhjtikh.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key-here>
SUPABASE_BUCKET=vehicleQrBucket
SUPABASE_PASSPORT_FOLDER=passport
SUPABASE_QR_FOLDER=QRcode

4. Restart the dev server

   - Stop and start your dev server so Next.js picks up `.env.local`.
   - Commands:
     npm install
     npm run dev

5. Test the registration endpoint
   - Use the registration form in the app or a manual POST to `/api/register-driver` with multipart/form-data including `passportPhoto` file.
   - On success the endpoint returns `{ driverId }`. Confirm the `drivers` table row exists and files are present in Storage.

Optional: run quick local connectivity checks

- A small test script is included at `scripts/test-supabase-connection.js`.
- After creating `.env.local` (with `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`), run:

```powershell
node scripts/test-supabase-connection.js
```

This will run basic Postgres and Storage checks and attempt a small upload + signed URL.

Security notes

- Keep `SUPABASE_SERVICE_ROLE_KEY` strictly server-side. Never expose it to browsers or commit in source control.
- If you want the client to upload files directly, implement signed upload policies or presigned URLs — do not use the service role key in client code.

If you want, I can:

- Create a tiny test script to POST sample data to the endpoint (server-side only; requires .env.local to be set).
- Create a migration runner (node script) to apply SQL migrations automatically from `db/migrations`.
- Migrate any other Firestore references left in the repo (I removed server-side admin helper but client auth remains unchanged).
