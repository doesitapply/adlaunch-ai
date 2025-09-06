# AdLaunch.ai Deployment Guide

## 🚀 Production Deployment

This guide covers deploying AdLaunch.ai to production with all required services.

## Prerequisites

- GitHub repository (already set up)
- Vercel account
- All service accounts configured (Supabase, Stripe, AI providers)

## Step 1: Deploy to Vercel

### 1.1 Connect Repository

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project"
3. Import your GitHub repository: `doesitapply/adlaunch-ai`
4. Vercel will auto-detect Next.js configuration

### 1.2 Configure Build Settings

- **Framework Preset**: Next.js
- **Root Directory**: `./` (default)
- **Build Command**: `npm run build` (auto-detected)
- **Output Directory**: `.next` (auto-detected)
- **Install Command**: `npm install` (auto-detected)

## Step 2: Environment Variables

Add all required environment variables in Vercel dashboard:

### Required Variables
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_your_key
STRIPE_SECRET_KEY=sk_live_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# AI Providers (at least one required)
OPENAI_API_KEY=sk-proj-your-openai-key
GOOGLE_API_KEY=AIzaSy-your-google-key

# App Configuration
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
ENCRYPTION_KEY=your_32_character_encryption_key

# Optional
SUPABASE_WEBHOOK_SECRET=your_supabase_webhook_secret
```

### 1.3 Deploy

1. Click "Deploy" to start the deployment
2. Wait for build to complete (usually 2-3 minutes)
3. Note your production URL: `https://your-project.vercel.app`

## Step 3: Configure Production Webhooks

### 3.1 Stripe Webhook

1. Go to Stripe Dashboard → Developers → Webhooks
2. Click "Add endpoint"
3. **Endpoint URL**: `https://your-domain.vercel.app/api/webhooks/stripe`
4. **Events**: Select `checkout.session.completed`
5. Copy the webhook signing secret
6. Update `STRIPE_WEBHOOK_SECRET` in Vercel environment variables

### 3.2 Supabase Webhook (Optional)

1. Go to Supabase Dashboard → Database → Webhooks
2. Create new webhook:
   - **Table**: `projects`
   - **Events**: `UPDATE`
   - **URL**: `https://your-domain.vercel.app/api/webhooks/supabase`
   - **HTTP Headers**: `Content-Type: application/json`
3. Copy the webhook secret and add to Vercel as `SUPABASE_WEBHOOK_SECRET`

## Step 4: Update Service URLs

### 4.1 Meta/Facebook OAuth

1. Go to Facebook Developers → Your App → Facebook Login → Settings
2. Update Valid OAuth Redirect URIs:
   - Add: `https://your-domain.vercel.app/api/auth/callback/meta`
   - Remove: `http://localhost:3000/api/auth/callback/meta`

### 4.2 Stripe Checkout URLs

The app automatically uses `NEXT_PUBLIC_APP_URL` for success/cancel URLs, so no manual updates needed.

## Step 5: Test Production Deployment

### 5.1 Basic Functionality

1. **Landing Page**: Visit your production URL
2. **Free Trial**: Test the free trial form
3. **Pricing**: Test the pricing page
4. **AI Status**: Visit `/api/ai-status` to verify AI configuration

### 5.2 Payment Flow

1. **Create Account**: Sign up for a new account
2. **Payment**: Use test card `4242 4242 4242 4242`
3. **Webhook**: Verify webhook receives `checkout.session.completed`
4. **Database**: Check Supabase for new project entry

### 5.3 Admin Panel

1. **Access**: Visit `/admin` (requires authentication)
2. **Projects**: Verify new projects appear
3. **Status**: Check project status updates

## Step 6: Custom Domain (Optional)

### 6.1 Add Domain in Vercel

1. Go to Project Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions
4. Update `NEXT_PUBLIC_APP_URL` to your custom domain

### 6.2 Update Service URLs

Update all service URLs to use your custom domain:
- Stripe webhook URL
- Supabase webhook URL
- Facebook OAuth redirect URI

## Step 7: Monitoring & Maintenance

### 7.1 Vercel Analytics

1. Enable Vercel Analytics in project settings
2. Monitor performance and errors
3. Set up alerts for critical issues

### 7.2 Error Tracking

1. Set up Sentry (optional) for error tracking
2. Monitor API endpoint health
3. Check webhook delivery status

### 7.3 Database Monitoring

1. Monitor Supabase usage and performance
2. Check for failed webhook deliveries
3. Review project status and completion rates

## Troubleshooting

### Common Issues

**Build Failures**
- Check environment variables are set correctly
- Verify all required dependencies are in `package.json`
- Check build logs for specific errors

**Webhook Failures**
- Verify webhook URLs are accessible
- Check webhook secrets match exactly
- Test webhook endpoints manually

**Database Connection Issues**
- Verify Supabase project is active
- Check API keys are correct
- Ensure database schema is applied

**AI Service Issues**
- Check AI provider API keys are valid
- Verify billing is set up for AI providers
- Test AI status endpoint

### Debug Tools

- **Vercel Function Logs**: Check function execution logs
- **Supabase Logs**: Monitor database queries and errors
- **Stripe Dashboard**: Check webhook delivery status
- **Browser DevTools**: Check client-side errors

## Security Checklist

- [ ] All environment variables are set securely
- [ ] HTTPS is enabled (automatic with Vercel)
- [ ] Webhook secrets are properly configured
- [ ] Database RLS policies are active
- [ ] API rate limiting is working
- [ ] No sensitive data in client-side code

## Performance Optimization

- [ ] Enable Vercel Edge Functions (if needed)
- [ ] Configure CDN for static assets
- [ ] Optimize images and assets
- [ ] Monitor Core Web Vitals
- [ ] Set up caching strategies

## Go-Live Checklist

- [ ] All services configured and tested
- [ ] Payment flow working end-to-end
- [ ] Webhooks receiving and processing events
- [ ] Database storing data correctly
- [ ] AI services generating content
- [ ] Admin panel monitoring projects
- [ ] Custom domain configured (if applicable)
- [ ] Error tracking set up
- [ ] Performance monitoring active

## Post-Deployment

1. **Monitor**: Watch for errors and performance issues
2. **Test**: Regularly test the complete user flow
3. **Backup**: Ensure database backups are configured
4. **Scale**: Monitor usage and scale as needed
5. **Update**: Keep dependencies and services updated

Your AdLaunch.ai platform is now live and ready to generate revenue! 🚀
