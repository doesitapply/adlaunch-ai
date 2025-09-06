# AdLaunch.ai Setup Guide

This guide will walk you through setting up all the required services and configuring AdLaunch.ai for production use.

## Prerequisites

- Node.js 18+ installed
- A domain name (for production)
- Credit card for service subscriptions

## Step 1: Service Setup

### 1.1 Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be ready (usually 2-3 minutes)
3. Go to **SQL Editor** and run the SQL from `database-schema.sql`
4. Go to **Project Settings** > **API** and copy:
   - Project URL
   - `anon` public key
   - `service_role` secret key (keep this secure!)

### 1.2 Stripe Setup

1. Create account at [stripe.com](https://stripe.com)
2. Go to **Products** and create a new product:
   - Name: "AdLaunch.ai Campaign Setup"
   - Price: $199.00 (one-time)
3. Go to **Developers** > **API keys** and copy:
   - Publishable key
   - Secret key
4. Go to **Developers** > **Webhooks** and create endpoint:
   - URL: `https://yourdomain.com/api/webhooks/stripe`
   - Events: `checkout.session.completed`
   - Copy the webhook signing secret

### 1.3 AI Providers (Image + Copy)

1. OpenAI (recommended)
   - Create account at [platform.openai.com](https://platform.openai.com)
   - Get an API key from API keys
   - Used for both copy and image generation
2. Google AI (optional, copy only)
   - Create key at [ai.google.dev](https://ai.google.dev)
   - Used as a fallback for copy generation

### 1.4 OpenAI Setup

1. Create account at [platform.openai.com](https://platform.openai.com)
2. Go to **API keys** and create a new secret key
3. Add billing information (required for API usage)
4. Copy your API key

### 1.5 Meta for Developers Setup

1. Go to [developers.facebook.com](https://developers.facebook.com)
2. Create a new app of type "Business"
3. Add the **Facebook Login** product
4. Configure Facebook Login:
   - Valid OAuth Redirect URIs: `https://yourdomain.com/api/auth/callback/meta`
   - Add permissions: `ads_management`, `ads_read`, `pages_show_list`, `business_management`, `pages_read_engagement`
5. Go to **App Settings** and copy:
   - App ID
   - App Secret

## Step 2: Environment Configuration

Update your `.env.local` file with all the keys you collected:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# AI
OPENAI_API_KEY=your_openai_api_key

# Meta (Facebook)
META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret
NEXT_PUBLIC_META_APP_ID=your_meta_app_id

# Encryption (generate a random 32-character string)
ENCRYPTION_KEY=your_32_character_encryption_key

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
## For production set to: https://yourdomain.com
```

## Step 3: Code Configuration

No code changes required for keys. Ensure you set `NEXT_PUBLIC_META_APP_ID` (for Facebook OAuth) and at least one AI key.

### 3.1 (Optional) Webhook Verification

If you enable Supabase Database Webhooks, set `SUPABASE_WEBHOOK_SECRET` and add it as the webhook secret in Supabase. The app will verify the `x-supabase-signature` against the raw payload.

## Step 4: Database Webhook Setup (Optional)

For automatic ad generation when projects are ready:

1. In Supabase, go to **Database** > **Webhooks**
2. Create a new webhook:
   - Table: `projects`
   - Events: `UPDATE`
   - URL: `https://yourdomain.com/api/webhooks/supabase`
   - HTTP Headers: `Content-Type: application/json`

## Step 5: Testing

### 5.1 Local Testing

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Test the internal tool:
   - Go to `http://localhost:3000/internal`
   - Enter a website URL
   - Verify ad generation works

3. Test the full flow:
   - Create an account at `http://localhost:3000/signup`
   - Go to pricing and complete checkout
   - Complete onboarding
   - Check admin panel for project status

### 5.2 Production Deployment

1. Deploy to Vercel:
   ```bash
   npx vercel --prod
   ```

2. Update webhook URLs in Stripe and Supabase with your production domain

3. Test the complete flow in production

## Step 6: Go-to-Market

### 6.1 Internal Tool Usage

1. Use the internal tool to generate 20+ ad mockups
2. Find local businesses on Google Maps or Yelp
3. Send personalized outreach emails with mockups
4. Include Stripe payment link for easy conversion

### 6.2 Client Onboarding

1. When clients pay, they'll be redirected to onboarding
2. Guide them through the 3-step process
3. Monitor the admin panel for project status
4. Manually trigger ad engine if needed

## Troubleshooting

### Common Issues

1. **Facebook OAuth fails**: Check redirect URI matches exactly
2. **Stripe webhook fails**: Verify webhook URL and secret
3. **Ad creation fails**: Check Facebook permissions and ad account access
4. **Image generation fails**: Verify your OpenAI key is valid (falls back to placeholder image if unavailable)

### Debug Tools

- Use the admin panel to monitor project status
- Check browser console for client-side errors
- Check server logs for API errors
- Use Supabase dashboard to inspect database

## Security Notes

- Never commit `.env.local` to version control
- Use environment variables for all secrets
- Regularly rotate API keys
- Monitor for unusual activity
- Use HTTPS in production

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review service documentation
3. Check the code comments for implementation details
