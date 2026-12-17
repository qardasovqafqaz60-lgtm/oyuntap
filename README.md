# OyunTap

A responsive gaming store with multilingual discovery, an animated OyunTap welcome screen, Supabase PostgreSQL and Storage, and an admin panel protected by the configured Gmail address and password.

## Requirements

- Node.js 22.5 or later (uses the built-in `node:sqlite` module)
- npm

## Supabase setup

1. Create a Supabase project.
2. Authenticate and link the CLI with `npx supabase login` and `npx supabase link --project-ref <project-ref>`.
3. Review `npx supabase db push --dry-run --remote` before applying tracked migrations with `npx supabase db push --yes --remote`. These migrations create the catalog tables, private admin-session table, image bucket, and Realtime publication. Do not pull or overwrite an existing remote schema without reviewing and approving that change.
4. Copy `.env.example` to `.env` and set `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `ADMIN_EMAIL`. Put your Supabase secret key in `SUPABASE_SERVICE_ROLE_KEY`; keep it server-side and never commit `.env`.
5. In Supabase Auth, enable Email/password sign-in and disable public sign-ups. Create or confirm the admin user and set its password in Supabase Auth.
6. Confirm the allowlisted admin user, then import the current catalog and uploaded artwork:

```powershell
npm install
npm run setup:admin
npm run migrate:supabase
npm start
```

The importer is safe to rerun and does not migrate old passwords or sessions. The server seeds the starter catalog only if the Supabase games table is empty. Open `http://localhost:3000` for the store and `/az/admin` (or another language prefix) to manage it. Admin access is restricted to `ADMIN_EMAIL`; sign in with that email and its Supabase Auth password.

Set `PORT` to change the listening port. Set `APP_URL` to the public canonical origin before deploying, for example `https://store.example.com`. In production, set `NODE_ENV=production` so the admin session cookie is marked secure; serve the site over HTTPS. Only the allowlisted admin email can sign in, and public sign-ups are disabled.

## Deploying on Vercel

- Import the GitHub repository in Vercel. Keep the project root at `.`, select the Express framework preset and Node.js 22.x runtime, and let Vercel detect the Express app exported from `server.js`; no custom rewrite, build command, or output directory is required.
- Enable Vercel system environment variables so the app can detect the serverless runtime and use the deployment domain.
- Add these required variables under **Project Settings > Environment Variables** for Production (and Preview if you use it): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, and either `SUPABASE_ANON_KEY` or `SUPABASE_PUBLISHABLE_KEY`. Never use the service-role key in browser code.
- Set `APP_URL` to the final HTTPS domain after assigning it in Vercel. If omitted, canonical URLs fall back to Vercel's production domain or the request host.
- Apply the tracked Supabase migrations to the same project, create the admin user in Supabase Auth, and confirm the `gamexora` Storage bucket before testing the deployment.
- Vercel functions do not keep a permanent process alive. On Vercel, the app disables its server-side Realtime/SSE connection; browsers fall back to checking for store changes once per minute. Always-on Node hosts keep using Realtime.
- Vercel limits request bodies to 4.5 MB by default, so admin image uploads are limited to 4 MB. Larger images must be resized before uploading.
- After deployment, test `/`, `/az`, `/api/store`, `/sitemap.xml`, admin sign-in, and an image upload smaller than 4 MB. Configure `CONTACT_EMAIL` and `ADSENSE_PUBLISHER_ID` only when those values are ready.

## SEO, trust pages, and advertising

- Set `APP_URL` to the exact HTTPS domain that will serve the site. Canonical URLs, `robots.txt`, and the generated image sitemap use this origin in production.
- Set `ADSENSE_PUBLISHER_ID` to your approved `ca-pub-...` ID to load Google AdSense Auto Ads and show reserved ad placements. The server validates the ID and generates the matching `/ads.txt` record. The placeholder record is not a production publisher record; replace it by configuring the real ID before launch.
- Configure and test a Google-certified consent management platform in AdSense where required for your visitors' regions (including the EEA, UK, and Switzerland) before enabling personalized advertising.
- Set `CONTACT_EMAIL` or save a contact email in Admin > Site settings. The contact form validates fields and opens the visitor's email application; it does not transmit or store messages on the server.
- Localized About, Contact, Privacy Policy, and Terms pages are linked in the footer. Review their wording for your actual vendors, jurisdiction, consent requirements, and copyright process before publishing.
- `/sitemap.xml` is generated from games that exist in the catalog and includes localized static/platform routes and game image metadata. Empty platform pages are excluded. Search and admin pages are marked `noindex`.
- Game descriptions are editable per language. Add original gameplay, installation, and platform-specific details in the admin description fields; requirements and other facts should only be published when verified. The site does not fabricate ratings or pad pages with repeated filler.

AdSense approval, search placement, and Core Web Vitals depend on the live domain, consent configuration, content quality, traffic, and Google's evaluation; code changes cannot guarantee approval or a ranking position.

## Admin features

The admin panel manages games, translated descriptions, banner artwork and order, homepage section visibility/order, site branding, contact email, and social links. Game editing offers a selectable genre list, optional developer/publisher attribution, separate minimum and recommended PC requirements, localized overview/gameplay/installation/FAQ fields, and live previews for cover, banner, and screenshot URLs. Detailed localized game content and optional attribution are stored in the existing descriptions JSONB field, so these additions do not require a database migration. Add download links by pasting one valid HTTP(S) URL per line; no link name or platform entry is required. When a game has a download URL, its store card shows a localized download button that opens the first configured link; additional links remain available on the game page. Game pages show an inline video player with a thumbnail strip for the trailer and screenshots; video links may be YouTube or HTTPS MP4, WebM, and M4V files. Public pages refresh automatically through Supabase Realtime when games, banners, sections, or settings change. Add external download links only when you have a verified destination; the starter catalog intentionally has no download URLs. Uploaded JPG, PNG, WebP, and AVIF images are stored in the Supabase Storage bucket; catalog data and admin sessions are stored in Supabase. The configured admin account is managed through Supabase Auth.

Back up the Supabase project to preserve the catalog and uploaded artwork. The SQLite database in `data/` is retained as the local migration source; after migration, Supabase is authoritative.

## Live chat

The site-wide Tawk.to widget is configured in `public/app.js`; its script and connection origins are allowlisted by the server's Content Security Policy. Tawk.to may process chat messages and visitor technical data, as noted in the localized privacy text. Review Tawk.to's privacy terms before deployment.
