# NOXHOSTER v2 — Supabase customer portal

Includes the glassmorphism landing page, Supabase email/password sign-up and sign-in, session persistence, sign-out, customer dashboard, and create/list website project records protected by the existing `public.sites` RLS policies.

## Render environment variables
In the Render Static Site dashboard > Environment, add:
- `VITE_SUPABASE_URL` = your Supabase Project URL
- `VITE_SUPABASE_ANON_KEY` = your Supabase publishable key

These are browser-visible values by design. Never place Supabase secret/service-role keys or database passwords in frontend code or GitHub.

Build command: `npm install && npm run build`
Publish directory: `dist`

## Supabase Auth URL configuration
In Supabase Authentication > URL Configuration, set Site URL to your Render URL (for example `https://nox-hoster.onrender.com`) and add it to Redirect URLs.

## Current limitations
This milestone creates accounts and website project records only. It does not yet upload or serve customer website files, execute PHP/Node.js code, provision databases, or deploy customer projects. Those require a backend service, private storage, and isolated runtime infrastructure.
