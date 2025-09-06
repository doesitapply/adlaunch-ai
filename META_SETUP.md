# Meta Developer App Setup Guide

## Step 1: Create Meta Developer Account
1. Go to https://developers.facebook.com/
2. Click "Get Started" and log in with your Facebook account
3. Complete the developer verification process

## Step 2: Create a New App
1. Click "Create App" in the developer dashboard
2. Choose "Business" as the app type
3. Fill in the app details:
   - **App Name**: AdLaunch.ai
   - **App Contact Email**: your-email@example.com
   - **App Purpose**: Marketing and Advertising

## Step 3: Add Products
1. In your app dashboard, click "Add Product"
2. Add these products:
   - **Facebook Login** (for user authentication)
   - **Marketing API** (for ad creation)

## Step 4: Configure Facebook Login
1. Go to Facebook Login > Settings
2. Add these Valid OAuth Redirect URIs:
   - `https://glass-box-ai-web.vercel.app/api/auth/callback/meta`
   - `http://localhost:3000/api/auth/callback/meta` (for development)

## Step 5: Configure Marketing API
1. Go to Marketing API > Tools
2. Add your app to a Facebook Business Manager account
3. Request these permissions:
   - `ads_management`
   - `ads_read`
   - `pages_show_list`
   - `business_management`
   - `pages_read_engagement`

## Step 6: Get App Credentials
1. Go to Settings > Basic
2. Copy your **App ID** and **App Secret**
3. Add them to your `.env.local`:

```bash
META_APP_ID=your_app_id_here
META_APP_SECRET=your_app_secret_here
NEXT_PUBLIC_META_APP_ID=your_app_id_here
```

## Step 7: Test the Integration
1. Start your development server: `npm run dev`
2. Go to `/onboarding/[projectId]` and test Facebook login
3. Verify that the OAuth flow works correctly

## Important Notes
- **App Review**: For production use, you'll need to submit your app for review
- **Test Users**: Add test users to your app for development
- **Business Manager**: You need a Facebook Business Manager account for ad creation
- **Ad Account**: You need an active Facebook Ad Account for the Marketing API

## Troubleshooting
- **OAuth Error**: Check that redirect URIs match exactly
- **Permission Error**: Ensure all required permissions are granted
- **API Error**: Verify your app is added to Business Manager
