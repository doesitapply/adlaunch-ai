import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ipKey, rateLimit } from '@/lib/rate-limit'
import * as cheerio from 'cheerio'
import { OpenAI } from 'openai'
import { AIService } from '@/lib/ai-service'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null
const aiService = new AIService()

export async function POST(req: NextRequest) {
  try {
    const rl = rateLimit({ key: ipKey(req, 'free-trial'), limit: 5, windowMs: 60_000 })
    if (!rl.allowed) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

    const { email, websiteUrl } = await req.json()

    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 })
    }
    if (!websiteUrl) {
      return NextResponse.json({ error: 'Website URL is required' }, { status: 400 })
    }

    // Validate URL
    let url: URL
    try {
      url = new URL(websiteUrl)
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid protocol')
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 })
    }

    // Scrape website basics
    const response = await fetch(websiteUrl, { headers: { 'User-Agent': 'Mozilla/5.0 (AdLaunch.ai Demo)' } })
    if (!response.ok) return NextResponse.json({ error: 'Failed to fetch website' }, { status: 400 })
    const html = await response.text()
    const $ = cheerio.load(html)
    const companyName = $('title').first().text().trim() || $('h1').first().text().trim() || 'Business'
    let logoUrl = $('img[src*="logo"]').first().attr('src') || $('img[alt*="logo" i]').first().attr('src') || $('img[class*="logo" i]').first().attr('src')
    if (logoUrl && !logoUrl.startsWith('http')) logoUrl = new URL(logoUrl, websiteUrl).toString()

    // Headlines via OpenAI when available, otherwise fallback
    let headlines: string[] = []
    if (openai) {
      try {
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'Generate 3 distinct Facebook ad headlines under 40 chars.' },
            { role: 'user', content: `Company: ${companyName} URL: ${websiteUrl}` },
          ],
          max_tokens: 120,
          temperature: 0.8,
        })
        headlines = (completion.choices[0].message.content || '')
          .split('\n')
          .map(l => l.replace(/^\d+\.\s*/, '').trim())
          .filter(Boolean)
          .slice(0, 3)
      } catch { /* ignore */ }
    }
    if (headlines.length === 0) {
      headlines = [
        'Unlock More Customers',
        'Grow with Smart Ads',
        'Your Offer, Seen More',
      ]
    }

    // Optional AI image (or placeholder)
    let adImageUrl = ''
    try {
      const img = await aiService.generateAdImage(companyName, headlines[0] || 'Your Business Here', logoUrl || undefined)
      adImageUrl = img.imageUrl
    } catch { /* ignore */ }

    // Store prospect (includes email for follow-up inside metadata)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('prospects')
      .insert({
        website_url: websiteUrl,
        company_name: companyName,
        logo_url: logoUrl || null,
        generated_ad_image_url: adImageUrl || null,
        generated_ad_copy: { headlines, meta_email: email, trial: true },
      })
      .select()
      .single()

    if (error) return NextResponse.json({ error: 'Failed to save prospect' }, { status: 500 })

    return NextResponse.json(data)
  } catch (error: unknown) {
    console.error('Free trial error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
