# Deployment Checklist

Follow these steps to deploy **ClientPort** to production (Vercel/Netlify).

## 1. Domain & Branding
- [ ] Connect custom domain.
- [ ] Upload brand logo in Freelancer settings.
- [ ] Update `NEXT_PUBLIC_APP_URL` in environment variables.

## 2. API Keys & Secrets
Ensure all keys are added to your hosting provider's dashboard:
- `NEXT_PUBLIC_FIREBASE_*` (6 keys)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DODO_PAYMENTS_API_KEY`
- `DODO_PAYMENTS_WEBHOOK_SECRET`
- `RESEND_API_KEY`
- `CRON_SECRET` (For automated reminders)

## 3. Database & Storage
- [ ] Run `supabase_schema.sql` in Supabase SQL Editor.
- [ ] Ensure the `portals` bucket is created in Supabase Storage.
- [ ] Set "Public" access to `False` for the `portals` bucket (we use Signed URLs).

## 4. Webhooks
- [ ] Set your Dodo Payments webhook URL to `https://your-domain.com/api/webhooks/dodo`.
- [ ] Copy the Webhook Secret to your env vars.

## 5. Automated Reminders (Cron)
- [ ] Set up a recurring job (e.g., via Vercel Cron or GitHub Actions) to hit:
  `GET https://your-domain.com/api/cron/reminders`
  Headers: `Authorization: Bearer YOUR_CRON_SECRET`

## 6. Security Audit
- [ ] Verify RLS policies are active on all tables.
- [ ] Test client access: Clients should ONLY see their own files and invoices.
