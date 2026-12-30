# Pulijala Prashanth Goud

Next.js App Router, React, TypeScript, Tailwind CSS, Framer Motion, Lucide and Supabase. Use Node 24 and npm.

## Private preview

Run `npm ci` and `npm run dev`. Visit http://localhost:3000, /about and /admin. With no environment variables, the dashboard writes only to the current browser's local storage. The contact dialog downloads drafts. Sample profile data lives in lib/profile.ts. Clear the site's browser data to discard local changes. Browser edits do not transfer to Supabase. The default PDF summarizes the initial fields in English. Upload a formatted PDF for full work history, long entries or non-Latin text.

## Connect a Supabase project

1. Use a new project. Disable public signups in Authentication and create the owner with a strong password. Copy their user UUID.
2. Replace the all-zero UUID in supabase.sql and run the file once in the SQL editor. The biography has one public record. Only the owner can change it, upload to the public media bucket or read messages. The inbox API uses the server secret to insert messages. Database limits apply per email and globally. Add perimeter rate limiting for internet traffic.
3. Put these values in .env.local and restart. Use the same names in Vercel's environment settings. Never commit credentials.

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SECRET
SITE_VERIFIED=false
```

4. Test in a private staging deployment. Check that anonymous visitors cannot edit the biography or read messages. Sign in at /admin, verify the text and upload a portrait and resume. Confirm that contact form submissions appear in the owner's inbox. Entries display in dashboard order within each category. Empty optional fields stay hidden.
5. Only enter information approved for public viewing. This includes birth details and family memories. Uploads are public immediately, even before saving. Remove obsolete files directly from the media bucket. Clear old messages in the database as appropriate.

## Release

Get Prashanth's confirmation of the profile, inferred titles, tagline, documents, family permissions and contact details before public deployment. Keep the preview access-controlled. The robots noindex directive does not restrict access. After approval set SITE_VERIFIED=true and deploy the project folder using Vercel's Next.js preset. Use npm run build and npm start for a local production check.

## Browser checks

Run npm test against an unconfigured preview on port 3000 with Chromium at /usr/bin/chromium, or set TEST_URL for another local port. The smoke test uses an isolated browser context. Run node check.mjs for viewport screenshots in /tmp.
