# Vercel Deployment Guide

## Environment Variables Setup

The app requires Supabase environment variables to run. Follow these steps to deploy on Vercel:

### 1. Add Environment Variables to Vercel

Go to: **Vercel Dashboard → Project Settings → Environment Variables**

Add the following variables (get values from your Supabase project settings):

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_BUCKET=vehicleQrBucket
SUPABASE_PASSPORT_FOLDER=passport
SUPABASE_QR_FOLDER=QRcode
```

### 2. Get Values from Supabase

1. Log in to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to **Settings → API** (in left sidebar under Project)
4. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role secret** → `SUPABASE_SERVICE_ROLE_KEY`

### 3. Deploy

Push your changes to GitHub, and Vercel will automatically:

- Detect the new environment variables
- Build the project
- Deploy to production

### 4. Verify

After deployment, check that:

- The landing page loads without errors
- Login page works
- You can register a driver
- All features function correctly

## Troubleshooting

If you get "Missing environment variables" error:

- Verify all environment variables are set in Vercel
- Make sure they match exactly (case-sensitive)
- Redeploy after adding variables

## Local Development

For local development, use `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
# ... etc
```

Never commit `.env.local` to GitHub!
