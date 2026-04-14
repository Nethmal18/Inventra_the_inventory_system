# Shop Expiry Guard

This is a `Next.js` starter for an expiry-tracking web app for a grocery and variety shop. It is designed to help record product batches, watch upcoming expiry dates, and keep a simple daily review list ready for shop inspections.

## Current scope

- `Dashboard-first UI` for phone and desktop
- `Batch-based stock tracking` with sample data
- `Expiry helpers` for expired, urgent, watch, and healthy states
- `Supabase-ready structure` for the next phase

## Supabase project

- Project name: `Inventra_inventory App`
- Project ID: `slqrzmtcfvyrworpcwqg`
- Project URL: `https://slqrzmtcfvyrworpcwqg.supabase.co`

## Setup steps

1. Copy `.env.example` to `.env.local`.
2. In the Supabase dashboard, open `Connect` and copy:
   - `Project URL` into `NEXT_PUBLIC_SUPABASE_URL`
   - `Publishable key` into `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `service_role` key into `SUPABASE_SERVICE_ROLE_KEY`
3. In the Supabase SQL editor, run `supabase/schema.sql`.
4. For email alerts, add `ALERT_EMAIL_FROM` and `ALERT_EMAIL_TO` to `.env.local`,
   plus SMTP settings using either `SMTP_URL` or `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS`.
   For Gmail, use an App Password.
5. For SMS alerts, add `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `ALERT_SMS_FROM`, and `ALERT_SMS_TO`.
6. Set `INVENTRA_ADMIN_API_KEY` to protect sensitive maintenance routes (`/api/alerts/sync` and `/api/debug/inventory`).
7. For personal deployment on the public internet, set `INVENTRA_APP_USERNAME` and `INVENTRA_APP_PASSWORD` to enable app-wide Basic Auth.
8. Start the app with `npm run dev`.
9. After Auth is enabled, create accounts for you and your dad so both of you become inventory members.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Suggested next build steps

1. Add `Supabase Auth` pages for sign in and sign up.
2. Replace the demo dashboard data with real queries from `products`, `product_batches`, and `expiring_batches`.
3. Build forms for adding stock, editing batches, and marking removed items.
4. Add daily reminder jobs for email, WhatsApp, or SMS alerts.

## Key files

- `src/app/page.tsx`: dashboard-style homepage
- `src/lib/demo-data.ts`: mock shop and batch data
- `src/lib/expiry.ts`: expiry calculation helpers
- `src/lib/supabase/*`: Supabase clients and proxy helpers
- `src/types/database.ts`: starter database types
- `supabase/schema.sql`: initial inventory database schema
