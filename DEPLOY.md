# KONSTRUKT — Vercel Deployment Checklist

## Step 1: GitHub
- [ ] Push all changes to GitHub
- [ ] Repo is public or Vercel has access

## Step 2: Vercel Project Setup
- [ ] Go to vercel.com → New Project → Import from GitHub
- [ ] Select the KONSTRUKT repository
- [ ] Framework: Next.js (auto-detected)
- [ ] Root directory: [leave blank if package.json is at root]
- [ ] Build command: npm run build
- [ ] Output directory: .next

## Step 3: Environment Variables (add ALL of these in Vercel dashboard)

### Clerk (PRODUCTION keys — not pk_test_ keys)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...
CLERK_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

### Supabase
NEXT_PUBLIC_SUPABASE_URL=https://[your-project].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

### AI Services
ANTHROPIC_API_KEY=sk-ant-...
NEXT_PUBLIC_MESHY_API_KEY=...

### App
NEXT_PUBLIC_APP_URL=https://[your-vercel-domain].vercel.app

## Step 4: Clerk Production Setup
- [ ] Go to clerk.com → Switch to Production instance
- [ ] Copy production NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY
- [ ] Add your Vercel domain under Clerk → Domains
- [ ] Set up Clerk webhook pointing to: https://[domain]/api/webhooks/clerk
- [ ] Copy webhook secret → add as CLERK_WEBHOOK_SECRET in Vercel

## Step 5: Supabase Setup
- [ ] In Supabase → Authentication → URL Configuration:
    Site URL: https://[your-vercel-domain].vercel.app
    Redirect URLs: https://[your-vercel-domain].vercel.app/**
- [ ] Confirm RLS policies are active on all tables
- [ ] Confirm Clerk JWT template named "supabase" is configured

## Step 6: Post-Deploy Verification
- [ ] Visit [domain] → landing page loads
- [ ] Click Sign Up → Clerk auth works
- [ ] Student dashboard loads with token count
- [ ] AI chat sends and streams a response
- [ ] Prompt generator returns a result
- [ ] 3D Design Studio opens
- [ ] Admin dashboard accessible with admin role
- [ ] No console errors in browser DevTools
