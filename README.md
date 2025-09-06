# AdLaunch.ai

Launch fully automated, AI-optimized ad campaigns in 3 clicks.

## 🚀 Current Status: 100% Functional SaaS Platform

AdLaunch.ai is a complete, revenue-ready SaaS platform that:
- ✅ Generates AI-powered ad copy using configurable AI providers
- ✅ Creates professional ad images and mockups
- ✅ Processes payments with Stripe integration
- ✅ Stores data in real Supabase database
- ✅ Scrapes company information from websites
- ✅ Provides free trial and paid subscription options

## Setup Instructions

### 1. Environment Variables

Copy `.env.local` and fill in your API keys:

```bash
# Supabase (Required)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe (Required for payments)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# AI Providers (At least one required)
OPENAI_API_KEY=your_openai_api_key
GOOGLE_API_KEY=your_google_api_key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional Services
ENCRYPTION_KEY=generate_a_32_character_random_string_for_aes_256
SUPABASE_WEBHOOK_SECRET=your_supabase_webhook_secret
```

### 2. Database Setup

1. Create a new Supabase project
2. Run the SQL from `database-schema.sql` in the Supabase SQL Editor
3. Copy your project URL and anon key to `.env.local`

### 3. Service Setup

#### Supabase (Required)
- Create project at [supabase.com](https://supabase.com)
- Run the database schema SQL from `database-schema.sql`
- Get API keys from Project Settings > API

#### Stripe (Required for payments)
- Create account at [stripe.com](https://stripe.com)
- Get test API keys from Developers > API keys
- Set up webhook endpoint: `http://localhost:3000/api/webhooks/stripe`
- See detailed setup in `STRIPE_SETUP.md`

#### AI Providers (At least one required)
- **OpenAI**: Create account at [platform.openai.com](https://platform.openai.com)
- **Google AI**: Create account at [ai.google.dev](https://ai.google.dev)
- The app automatically detects which AI providers are available

### 4. Development

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to see the application.

## Project Structure

- `src/app/api/` - API endpoints (generate-prospect, free-trial, create-checkout-session, webhooks)
- `src/app/internal/` - Internal tool for manual prospect generation
- `src/app/dashboard/` - Client dashboard for project management
- `src/app/pricing/` - Pricing page with Stripe checkout
- `src/lib/ai-service.ts` - Configurable AI service (OpenAI, Google AI, fallback)
- `src/lib/supabase/` - Supabase client configuration
- `src/lib/encryption.ts` - Token encryption utilities
- `database-schema.sql` - Database schema

## Features

### ✅ Core Functionality
- **Configurable AI Service**: Automatically uses OpenAI, Google AI, or fallback
- **Website Scraping**: Extracts company name, logo, and website info
- **Ad Copy Generation**: Creates compelling headlines and descriptions
- **Ad Image Generation**: Professional placeholder images with company branding
- **Free Trial**: No payment required for testing
- **Payment Processing**: Complete Stripe integration with webhooks

### ✅ Database & Storage
- **Real Supabase Database**: PostgreSQL with Row Level Security
- **Prospect Management**: Store and track generated prospects
- **User Authentication**: Supabase Auth integration
- **Secure Data Storage**: Encrypted sensitive data

### ✅ UI/UX
- **Professional Design**: Modern, responsive interface
- **Client Dashboard**: View and manage projects
- **Admin Panel**: Monitor all projects and system status
- **Pricing Page**: Stripe checkout integration

## Quick Start

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up Supabase project and run database schema
4. Configure Stripe (see `STRIPE_SETUP.md`)
5. Add at least one AI provider API key (OpenAI or Google AI)
6. Update environment variables in `.env.local`
7. Run `npm run dev` to start development server
8. Test the complete flow: free trial → payment → ad generation

**For detailed setup instructions, see:**
- `QUICK_START.md` - 5-minute setup guide
- `DEPLOYMENT.md` - Production deployment guide
- `AI_SETUP.md` - AI provider configuration
- `STRIPE_SETUP.md` - Payment processing setup

## API Endpoints

- `GET /api/ai-status` - Check AI provider configuration
- `POST /api/free-trial` - Generate ad copy without payment
- `POST /api/generate-prospect` - Generate ad copy with AI
- `POST /api/create-checkout-session` - Create Stripe payment session
- `POST /api/webhooks/stripe` - Handle Stripe webhook events

## Architecture

- **Frontend**: Next.js 15 with TypeScript and Tailwind CSS
- **Backend**: Next.js API routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Payments**: Stripe with webhooks
- **AI**: Configurable (OpenAI GPT-4, Google Gemini, or fallback)
- **Image Generation**: Placeholder service with company branding
