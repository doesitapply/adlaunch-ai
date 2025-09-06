import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { AIService } from '@/lib/ai-service'
import * as cheerio from 'cheerio'
import { assertServerEnv } from '@/lib/env'
import { ipKey, rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const aiService = new AIService()

export async function POST(req: NextRequest) {
  try {
    // Env check and rate limiting
    assertServerEnv()
    const rl = rateLimit({ key: ipKey(req, 'generate-prospect'), limit: 10, windowMs: 60_000 })
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
    }
    const { websiteUrl } = await req.json()

    if (!websiteUrl) {
      return NextResponse.json({ error: 'Website URL is required' }, { status: 400 })
    }

    // Validate URL
    let url: URL
    try {
      url = new URL(websiteUrl)
      if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('Invalid protocol')
      }
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 })
    }

    // 1. Scrape website
    const response = await fetch(websiteUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AdLaunch.ai/1.0)'
      }
    })
    
    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch website' }, { status: 400 })
    }

    const html = await response.text()
    const $ = cheerio.load(html)
    
    // Extract company name from title or h1
    const companyName = $('title').first().text().trim() || 
                       $('h1').first().text().trim() || 
                       'Business'
    
    // Find logo URL (look for common logo patterns)
    let logoUrl = $('img[src*="logo"]').first().attr('src') ||
                  $('img[alt*="logo" i]').first().attr('src') ||
                  $('img[class*="logo" i]').first().attr('src')
    
    // Convert relative URLs to absolute
    if (logoUrl && !logoUrl.startsWith('http')) {
      logoUrl = new URL(logoUrl, websiteUrl).toString()
    }

    // 2. Generate ad copy using configurable AI service
    const adCopy = await aiService.generateAdCopy(companyName, websiteUrl)
    const headlines = adCopy.headlines

    // 3. Generate ad image using configurable AI service
    const adImage = await aiService.generateAdImage(companyName, headlines[0], logoUrl)
    const adImageUrl = adImage.imageUrl

    // 4. Save to database
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('prospects')
      .insert({
        website_url: websiteUrl,
        company_name: companyName,
        logo_url: logoUrl || null,
        generated_ad_image_url: adImageUrl || null,
        generated_ad_copy: { headlines }
      })
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to save prospect data' }, { status: 500 })
    }

    return NextResponse.json(data)

  } catch (error: unknown) {
    console.error('Generate prospect error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json({ 
      error: errorMessage
    }, { status: 500 })
  }
}
