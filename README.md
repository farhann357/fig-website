# FIG Website

Static, one-page FIG food brand site with a Supabase-backed admin at `/admin.html`. Product/category records, site settings, authentication, and uploaded pictures all use Supabase. No other database is used. There are no prices in the menu. Products support multiple pictures and open a details gallery with a WhatsApp enquiry link. Footer contact details and optional social links are managed in admin; social icons only appear when their links are set.

## Supabase setup

1. Create a Supabase project.
2. In **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql). If you already ran an earlier version of the schema, run the updated file again to add product galleries, contact fields, and social links.
3. In Supabase **Authentication → Users**, create the admin user. In that user's **App Metadata**, set `role` to `admin` (app metadata is trusted; user-editable metadata is not).
4. Copy the Project URL and anon/public key from **Project Settings → API** into [`supabase/config.js`](supabase/config.js).
5. In **Authentication → URL Configuration**, add your local development URL and the deployed Vercel URL to the allowed redirect URLs.

The site reads active categories/products and public site settings. Admin writes and image uploads require a signed-in account whose JWT app metadata has `role: admin`. The `fig-media` Storage bucket is public for image display, while upload/update/delete is admin-only. Never put a Supabase service-role key in this site.

## Run locally

Serve this folder over HTTP (ES modules do not work reliably from `file://`), for example with `npx serve .`, then open the printed local URL. Set the local URL in Supabase Authentication redirect settings if email confirmation is enabled.

## Deploy to Vercel

Import this folder/repository as a Vercel project. It is a static site; no build command or other database is required. `vercel.json` provides clean paths and security headers. The supplied FIG logo is in `assets/fig-logo.jpeg`; the admin can replace it and upload menu/category pictures directly from a computer.
