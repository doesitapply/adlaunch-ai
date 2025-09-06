import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { decrypt } from '@/lib/encryption'
import { OpenAI } from 'openai'
import { assertServerEnv } from '@/lib/env'
import { ipKey, rateLimit } from '@/lib/rate-limit'
import { AIService } from '@/lib/ai-service'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null
const aiService = new AIService()

export async function POST(req: NextRequest) {
  let projectId: string | undefined
  try {
    // Env check and rate limiting
    assertServerEnv()
    const rl = rateLimit({ key: ipKey(req, 'ad-engine'), limit: 30, windowMs: 60_000 })
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
    }

    try {
      const body = await req.json()
      projectId = body?.projectId
    } catch {}

    if (!projectId) {
      return NextResponse.json({ error: 'Project ID is required' }, { status: 400 })
    }

    const supabase = await createClient()

    // Get project data
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Get user credentials
    const { data: credentials, error: credentialsError } = await supabase
      .from('credentials')
      .select('*')
      .eq('user_id', project.user_id)
      .single()

    if (credentialsError || !credentials) {
      return NextResponse.json({ error: 'Facebook credentials not found' }, { status: 404 })
    }

    // Decrypt access token
    const accessToken = decrypt(credentials.meta_access_token_encrypted)

    // Determine a Page ID to use (not the user id)
    const pagesRes = await fetch(`https://graph.facebook.com/v18.0/me/accounts?access_token=${accessToken}`)
    const pagesData = await pagesRes.json()
    if (!pagesRes.ok || !pagesData?.data?.length) {
      return NextResponse.json({ error: 'No Facebook Pages available for this user' }, { status: 400 })
    }
    const pageId = pagesData.data[0].id as string

    // Generate ad copy using OpenAI
    let adVariations = [
      { headline: 'Get Started Today', copy: 'Transform your business with our innovative solution' },
      { headline: 'Transform Your Business', copy: 'Unlock growth potential with our proven strategies' },
      { headline: 'Unlock More Customers', copy: 'Reach your target audience and drive conversions' }
    ]
    
    if (openai) {
      try {
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are a world-class direct response copywriter specializing in Facebook ads. Generate compelling ad copy that drives clicks and conversions. Create 3 variations of headlines and ad copy.'
            },
            {
              role: 'user',
              content: `Create Facebook ad copy for:
              Business: ${project.business_name}
              Service: ${project.service_description}
              Target Audience: ${project.target_audience}
              Offer: ${project.offer}
              
              Generate 3 headline variations and corresponding ad copy.`
            }
          ],
          max_tokens: 500,
          temperature: 0.8
        })

        const adCopyText = completion.choices[0].message.content || ''
        const parsedVariations = parseAdCopy(adCopyText)
        if (parsedVariations.length > 0) {
          adVariations = parsedVariations
        }
      } catch (error) {
        console.error('OpenAI error:', error)
        // Use fallback headlines
      }
    }

    // Generate ad creative via AI image service (or placeholder)
    let adImageUrl = ''
    try {
      const img = await aiService.generateAdImage(project.business_name, adVariations[0].headline)
      adImageUrl = img.imageUrl || ''
    } catch (e) {
      console.warn('Ad image generation failed; proceeding without image')
    }

    // Get Facebook ad account (simplified - you'd need to implement proper account selection)
    const adAccountsResponse = await fetch(`https://graph.facebook.com/v18.0/me/adaccounts?access_token=${accessToken}`)
    const adAccountsData = await adAccountsResponse.json()
    
    if (!adAccountsData.data || adAccountsData.data.length === 0) {
      return NextResponse.json({ error: 'No Facebook ad accounts found' }, { status: 400 })
    }

    const adAccountId = adAccountsData.data[0].id

    // Create Facebook campaign
    const campaignResponse = await fetch(`https://graph.facebook.com/v18.0/${adAccountId}/campaigns?access_token=${accessToken}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: `${project.business_name} - Automated Campaign`,
        objective: 'LINK_CLICKS',
        status: 'PAUSED', // Start paused for review
      }),
    })

    const campaignData = await campaignResponse.json()

    if (!campaignData.id) {
      throw new Error('Failed to create campaign: ' + JSON.stringify(campaignData))
    }

    // Create ad set
    const adSetResponse = await fetch(`https://graph.facebook.com/v18.0/${adAccountId}/adsets?access_token=${accessToken}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: `${project.business_name} - Ad Set`,
        campaign_id: campaignData.id,
        targeting: {
          geo_locations: {
            countries: ['US'], // Default to US - you might want to make this configurable
          },
          age_min: 18,
          age_max: 65,
        },
        daily_budget: 2000, // $20 daily budget - make this configurable
        optimization_goal: 'LINK_CLICKS',
        billing_event: 'IMPRESSIONS',
        status: 'PAUSED',
      }),
    })

    const adSetData = await adSetResponse.json()

    if (!adSetData.id) {
      throw new Error('Failed to create ad set: ' + JSON.stringify(adSetData))
    }

    // Create ad creative
    const creativeResponse = await fetch(`https://graph.facebook.com/v18.0/${adAccountId}/adcreatives?access_token=${accessToken}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: `${project.business_name} - Creative`,
        object_story_spec: {
          page_id: pageId,
          link_data: {
            message: adVariations[0].copy,
            link: project.website_url,
            name: adVariations[0].headline,
            ...(adImageUrl && { picture: adImageUrl }),
          },
        },
      }),
    })

    const creativeData = await creativeResponse.json()

    if (!creativeData.id) {
      throw new Error('Failed to create creative: ' + JSON.stringify(creativeData))
    }

    // Create the actual ad
    const adResponse = await fetch(`https://graph.facebook.com/v18.0/${adAccountId}/ads?access_token=${accessToken}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: `${project.business_name} - Ad`,
        adset_id: adSetData.id,
        creative: {
          creative_id: creativeData.id,
        },
        status: 'PAUSED', // Start paused for review
      }),
    })

    const adData = await adResponse.json()

    if (!adData.id) {
      throw new Error('Failed to create ad: ' + JSON.stringify(adData))
    }

    // Update project with campaign details
    const { error: updateError } = await supabase
      .from('projects')
      .update({
        status: 'live',
        meta_campaign_id: campaignData.id,
        meta_ad_set_id: adSetData.id,
        meta_ad_id: adData.id,
      })
      .eq('id', projectId)

    if (updateError) {
      console.error('Failed to update project:', updateError)
    }

    return NextResponse.json({
      success: true,
      campaign_id: campaignData.id,
      ad_set_id: adSetData.id,
      ad_id: adData.id,
      ad_variations: adVariations,
    })

  } catch (error: unknown) {
    console.error('Ad engine error:', error)

    // Update project status to error
    try {
      if (projectId) {
        const supabase = await createClient()
        await supabase
          .from('projects')
          .update({ status: 'error' })
          .eq('id', projectId)
      }
    } catch (updateError) {
      console.error('Failed to update project status to error:', updateError)
    }

    const errorMessage = error instanceof Error ? error.message : 'Failed to create ad campaign'
    return NextResponse.json({ 
      error: errorMessage
    }, { status: 500 })
  }
}

function parseAdCopy(adCopyText: string) {
  const lines = adCopyText.split('\n').filter(line => line.trim())
  const variations = []
  
  let currentVariation = { headline: '', copy: '' }
  
  for (const line of lines) {
    if (line.match(/^\d+\./)) {
      // New variation
      if (currentVariation.headline) {
        variations.push(currentVariation)
      }
      currentVariation = { 
        headline: line.replace(/^\d+\.\s*/, '').trim(), 
        copy: '' 
      }
    } else if (line.trim()) {
      // Ad copy
      currentVariation.copy += line.trim() + ' '
    }
  }
  
  if (currentVariation.headline) {
    variations.push(currentVariation)
  }
  
  return variations.slice(0, 3) // Return max 3 variations
}
