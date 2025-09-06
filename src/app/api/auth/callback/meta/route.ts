import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { encrypt } from '@/lib/encryption'

export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const code = searchParams.get('code')
    const state = searchParams.get('state') // This is our projectId
    const error = searchParams.get('error')

    if (error) {
      console.error('Facebook OAuth error:', error)
      return NextResponse.redirect(new URL('/dashboard?error=facebook_auth_failed', req.url))
    }

    if (!code || !state) {
      return NextResponse.redirect(new URL('/dashboard?error=missing_parameters', req.url))
    }

    // Exchange code for access token
    const tokenResponse = await fetch('https://graph.facebook.com/v18.0/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: process.env.META_APP_ID!,
        client_secret: process.env.META_APP_SECRET!,
        redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/auth/callback/meta`,
        code,
      }),
    })

    const tokenData = await tokenResponse.json()

    if (!tokenData.access_token) {
      console.error('Failed to get access token:', tokenData)
      return NextResponse.redirect(new URL('/dashboard?error=token_exchange_failed', req.url))
    }

    // Get user info from Facebook
    const userResponse = await fetch(`https://graph.facebook.com/v18.0/me?access_token=${tokenData.access_token}`)
    const userData = await userResponse.json()

    if (!userData.id) {
      console.error('Failed to get user data:', userData)
      return NextResponse.redirect(new URL('/dashboard?error=user_data_failed', req.url))
    }

    // Get the current user from Supabase
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    // Encrypt the access token
    const encryptedToken = encrypt(tokenData.access_token)

    // Save credentials to database
    const { error: credentialsError } = await supabase
      .from('credentials')
      .upsert({
        user_id: user.id,
        meta_access_token_encrypted: encryptedToken,
        meta_user_id: userData.id,
      })

    if (credentialsError) {
      console.error('Failed to save credentials:', credentialsError)
      return NextResponse.redirect(new URL('/dashboard?error=credentials_save_failed', req.url))
    }

    // Update project status to generating
    const { error: projectError } = await supabase
      .from('projects')
      .update({ status: 'generating' })
      .eq('id', state)

    if (projectError) {
      console.error('Failed to update project status:', projectError)
      return NextResponse.redirect(new URL('/dashboard?error=project_update_failed', req.url))
    }

    // Redirect to dashboard with success
    return NextResponse.redirect(new URL('/dashboard?success=facebook_connected', req.url))

  } catch (error: unknown) {
    console.error('Facebook OAuth callback error:', error)
    return NextResponse.redirect(new URL('/dashboard?error=callback_failed', req.url))
  }
}
