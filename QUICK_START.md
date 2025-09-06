# Quick Start Guide

Get AdLaunch.ai running in 5 minutes with minimal setup.

## Prerequisites

- Node.js 18+ installed
- A Supabase account
- A Stripe account (test mode)
- At least one AI provider (OpenAI or Google AI)

## Step 1: Clone and Install

```bash
git clone <repository-url>
cd adlaunch-ai
npm install
```

## Step 2: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Go to SQL Editor and run the contents of `database-schema.sql`
3. Go to Settings → API and copy your project URL and anon key

## Step 3: Set Up Stripe

1. Go to [stripe.com](https://stripe.com) and create an account
2. Go to Developers → API keys (Test mode)
3. Copy your publishable key (`pk_test_...`) and secret key (`sk_test_...`)

## Step 4: Set Up AI Provider

Choose one:

### Option A: OpenAI (Recommended)
1. Go to [platform.openai.com](https://platform.openai.com)
2. Create an API key
3. Add billing information

### Option B: Google AI (Alternative)
1. Go to [ai.google.dev](https://ai.google.dev)
2. Create an API key

## Step 5: Configure Environment

Create `.env.local` with your keys:

```bash
# Supabase (Required)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe (Required)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# AI Provider (At least one required)
OPENAI_API_KEY=sk-proj-your-openai-key
# OR
GOOGLE_API_KEY=AIzaSy-your-google-key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Step 6: Start Development

```bash
npm run dev
```

## Step 7: Test the Application

1. **Open**: `http://localhost:3000`
2. **Test Free Trial**: Enter any website URL and email
3. **Test Payment**: Go to `/pricing` and use test card `4242 4242 4242 4242`
4. **Check AI Status**: Visit `/api/ai-status` to verify AI configuration

## Step 8: Set Up Webhooks (Optional)

For local testing with Stripe webhooks:

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login to Stripe
stripe login

# Forward webhooks to local server
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Copy the webhook secret to your .env.local
```

## Verification Checklist

- [ ] App loads at `http://localhost:3000`
- [ ] Free trial generates ad copy
- [ ] Stripe checkout creates payment session
- [ ] AI status shows configured provider
- [ ] Database writes prospect data
- [ ] Webhook processes payment events (if configured)

## Troubleshooting

### Common Issues

**"Missing required env var"**
- Check that all required environment variables are set
- Restart the development server after adding new variables

**"Invalid API key"**
- Verify your API keys are correct
- Check that you're using test keys for Stripe
- Ensure AI provider has billing enabled

**"Database connection failed"**
- Verify Supabase project is active
- Check that database schema was applied
- Confirm API keys are correct

**"Webhook signature verification failed"**
- Ensure webhook secret matches Stripe CLI output
- Check that webhook endpoint is accessible
- Verify webhook events are enabled

### Getting Help

- Check the logs in your terminal
- Visit `/api/ai-status` to verify configuration
- See `TECHNICAL_SPEC.md` for detailed architecture
- Review `AI_SETUP.md` for AI provider configuration

## Next Steps

Once everything is working:

1. **Deploy to Vercel**: Follow Vercel deployment guide
2. **Set up production webhooks**: Configure Stripe webhooks for production
3. **Add custom domain**: Configure your domain in Vercel
4. **Monitor usage**: Set up logging and monitoring
5. **Scale up**: Add more AI providers or features

## Production Checklist

- [ ] Use production Stripe keys
- [ ] Set up production webhooks
- [ ] Configure custom domain
- [ ] Set up monitoring
- [ ] Test complete payment flow
- [ ] Verify AI provider billing
- [ ] Set up error tracking
