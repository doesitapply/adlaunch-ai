# Stripe Setup Guide for AdLaunch.ai

This app uses Stripe Checkout and a webhook to create a project after successful payment.

The handler lives at `src/app/api/webhooks/stripe/route.ts:1` and expects the raw body plus a valid signing secret.

## Prerequisites

- Stripe account with Test mode
- Stripe CLI (recommended for local webhooks): https://stripe.com/docs/stripe-cli

## 1) Get Test API Keys

1. Open Stripe Dashboard → Developers → API keys (Test mode)
2. Copy:
   - Publishable key: starts with `pk_test_`
   - Secret key: starts with `sk_test_`

**Note**: This app also requires at least one AI provider (OpenAI or Google AI) for ad copy generation. See `AI_SETUP.md` for configuration details.

## 2) Local Webhook (Recommended)

Start your dev server in one terminal:

```bash
npm run dev
```

In another terminal, start Stripe CLI forwarding to your local webhook route:

```bash
stripe listen --forward-to http://localhost:3000/api/webhooks/stripe
```

The CLI prints a line like:

```
Ready! Your webhook signing secret is whsec_XXXXXXXXXXXXXXXXXXXXXXXX
```

Copy that `whsec_...` value — you need it as `STRIPE_WEBHOOK_SECRET`.

## 3) Environment Variables

Add to `.env.local` (local) or your Vercel project (production):

```bash
# Stripe (Test)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# App URL used in checkout redirect links
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Notes:
- The app uses `NEXT_PUBLIC_APP_URL` when constructing `success_url` and `cancel_url` in `create-checkout-session`.
- Publishable key is currently not required by the UI (we redirect to `session.url`), but is included for completeness if you later add Stripe.js.

## 4) Production Webhook

If deploying to Vercel:

1. In Stripe Dashboard → Developers → Webhooks (Test or Live), click “Add endpoint”.
2. Endpoint URL: `https://YOUR_DOMAIN/api/webhooks/stripe`
3. Select events: `checkout.session.completed`
4. Copy the signing secret and set it in Vercel env as `STRIPE_WEBHOOK_SECRET`.

## 5) Test the Payment Flow

1. Ensure you are logged in to the app (signup/login).
2. Visit `/pricing` and click the purchase button.
3. Complete checkout with test card `4242 4242 4242 4242` (any future expiry, any CVC, any ZIP).
4. Watch the Stripe CLI: you should see `checkout.session.completed` forwarded.
5. The webhook creates a new row in the `projects` table with status `onboarding` — verify in Supabase.

## Test Cards

- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- 3D Secure (SCA): `4000 0025 0000 3155`

## Troubleshooting

- 400 “Invalid signature”: `STRIPE_WEBHOOK_SECRET` does not match your current `stripe listen` session.
- 500 in webhook: ensure `STRIPE_SECRET_KEY` is valid and `raw` body is passed; our route reads the raw text before signature verification.
- No project created: webhook not firing or not forwarded; confirm events in Stripe CLI and that the app is running.
- Redirect returns to the wrong host: set `NEXT_PUBLIC_APP_URL` correctly.

## Notes

- Code uses Stripe API version `2024-06-20` in the server SDK initialization.
- Test vs Live: switch keys and Webhook secret accordingly. Keep environments separate.
