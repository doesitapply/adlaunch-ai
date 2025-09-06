# AdLaunch.ai Technical Specification

## System Overview

AdLaunch.ai is a Next.js 15 SaaS platform that generates AI-powered ad campaigns for businesses. The system is built with a configurable AI service, real-time payment processing, and a PostgreSQL database.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   External      │
│   (Next.js 15)  │    │   (API Routes)  │    │   Services      │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ • Landing Page  │◄──►│ • AI Service    │◄──►│ • OpenAI API    │
│ • Dashboard     │    │ • Web Scraping  │    │ • Google AI     │
│ • Pricing       │    │ • Payment Flow  │    │ • Stripe API    │
│ • Admin Panel   │    │ • Webhooks      │    │ • Supabase DB   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Technology Stack

### Frontend
- **Framework**: Next.js 15.5.2 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui
- **Forms**: react-hook-form + Zod validation

### Backend
- **Runtime**: Node.js (Vercel Functions)
- **API**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Payments**: Stripe

### AI Services
- **Primary**: OpenAI GPT-4o-mini
- **Secondary**: Google Gemini 1.5 Flash
- **Fallback**: Company name-based headlines

## Database Schema

### Tables

#### `profiles`
- User profile information
- Linked to Supabase Auth users
- RLS enabled for user isolation

#### `projects`
- Client project data
- Status tracking (pending_payment, onboarding, generating, live, error)
- Business information and campaign settings

#### `credentials`
- Encrypted Facebook access tokens
- User-specific OAuth credentials
- AES-256-GCM encryption

#### `prospects`
- Generated prospect data
- Company information and ad copy
- No RLS (internal tool access)

## API Endpoints

### Public Endpoints
- `GET /` - Landing page
- `GET /pricing` - Pricing page
- `GET /api/ai-status` - AI configuration status

### Protected Endpoints
- `GET /dashboard` - Client dashboard
- `GET /admin` - Admin panel
- `GET /internal` - Internal tool

### API Routes
- `POST /api/free-trial` - Generate ad copy (no payment)
- `POST /api/generate-prospect` - Generate ad copy with AI
- `POST /api/create-checkout-session` - Create Stripe payment
- `POST /api/webhooks/stripe` - Handle Stripe webhooks
- `POST /api/webhooks/supabase` - Handle Supabase webhooks

## AI Service Architecture

### Configurable AI Service
```typescript
class AIService {
  private provider: 'openai' | 'google' | 'fallback'
  
  async generateAdCopy(companyName: string, websiteUrl: string): Promise<AdCopyResult>
  async generateAdImage(companyName: string, headline: string): Promise<AdImageResult>
}
```

### Provider Selection Logic
1. Check for `OPENAI_API_KEY` → Use OpenAI
2. Check for `GOOGLE_API_KEY` → Use Google AI
3. Fallback to company name-based headlines

## Payment Flow

### Stripe Integration
1. **Checkout Session Creation**: `POST /api/create-checkout-session`
2. **Payment Processing**: Stripe Checkout UI
3. **Webhook Handling**: `POST /api/webhooks/stripe`
4. **Success Redirect**: `/dashboard?success=true`

### Webhook Events
- `checkout.session.completed` - Payment successful
- `payment_intent.succeeded` - Payment confirmed
- `charge.succeeded` - Charge completed

## Security

### Data Protection
- **Encryption**: AES-256-GCM for sensitive tokens
- **RLS**: Row Level Security on all user tables
- **Validation**: Zod schema validation for all inputs
- **Rate Limiting**: In-memory sliding window rate limiter

### Environment Variables
- **Required**: Supabase, Stripe, at least one AI provider
- **Optional**: Encryption key, webhook secrets
- **Validation**: Type-safe environment variable handling

## Deployment

### Vercel Configuration
- **Framework**: Next.js
- **Node Version**: 18.x
- **Build Command**: `npm run build`
- **Environment Variables**: Set in Vercel dashboard

### Database Migration
- **Method**: Supabase CLI
- **Schema**: `database-schema.sql`
- **Commands**: `npx supabase db push`

## Performance

### Optimization
- **Static Generation**: Landing and pricing pages
- **Dynamic Rendering**: Dashboard and admin pages
- **API Caching**: In-memory rate limiting
- **Image Optimization**: Next.js Image component

### Monitoring
- **Error Tracking**: Optional Sentry integration
- **Logging**: Console logging for debugging
- **Health Checks**: `/api/ai-status` endpoint

## Development

### Local Setup
1. Clone repository
2. Install dependencies: `npm install`
3. Set up environment variables
4. Run database migrations
5. Start development server: `npm run dev`

### Testing
- **Build Test**: `npm run build`
- **Lint Check**: `npm run lint`
- **Type Check**: `npm run type-check`
- **API Testing**: Use provided test scripts

## Scalability

### Current Limitations
- **Rate Limiting**: In-memory (single instance)
- **Image Generation**: Placeholder service
- **Database**: Single Supabase instance

### Future Improvements
- **Redis**: Distributed rate limiting
- **Image Service**: Dedicated image generation
- **Database Sharding**: Multiple Supabase instances
- **CDN**: Global content delivery

## Compliance

### Data Privacy
- **GDPR**: User data deletion on account closure
- **CCPA**: Data export and deletion capabilities
- **SOC 2**: Supabase compliance

### Payment Security
- **PCI DSS**: Stripe handles payment data
- **3D Secure**: Stripe 3DS authentication
- **Webhook Security**: HMAC signature verification
