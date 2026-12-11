# LaserHuis Pro – Advanced Image Dithering

Source of **dithering.laserhuis.com**: a React + Vite single-page app that prepares images
for laser engraving (dithering, toolset, material presets) with Supabase accounts and
Stripe payment links.

## Where this code comes from

- Base: the Lovable project "Laserhuis Clone" (GitHub `joeri9600/laserhuis-clone`, commit `edfd17a`, 17 April 2026).
- The version live on Hostinger (built 13 May 2026) had changes that were never pushed.
  Those were rebuilt here from the live site in December 2026:
  Supabase login/signup/password reset, credits and licenses (`customers`, `licenses` tables),
  admin dashboard, Stripe payment links, guest/registered daily limits, updated texts, title and CSP.

## Run locally

```bash
npm install
cp .env.example .env   # fill in VITE_SUPABASE_ANON_KEY
npm run dev
```

## Deploy (Vercel)

- Framework: Vite, build `npm run build`, output `dist` (see `vercel.json`, which also rewrites all routes to `index.html`).
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ADMIN_EMAILS`.
- Domain `dithering.laserhuis.com`: add it in Vercel, then point the `dithering` CNAME in Cloudflare to Vercel.
  Supabase redirect URLs stay the same because the domain does not change.

## To verify

- `src/lib/config.ts` → `STRIPE_LINKS`: the mapping of the 7 payment links to plans follows their
  order in the live build. Check each link in the Stripe dashboard.
