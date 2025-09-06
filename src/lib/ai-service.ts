import { OpenAI } from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'

export interface AdCopyResult {
  headlines: string[]
  descriptions?: string[]
  callToAction?: string
}

export interface AdImageResult {
  imageUrl: string
  altText?: string
}

export type AIProvider = 'openai' | 'google' | 'fallback'

export class AIService {
  private provider: AIProvider
  private openai?: OpenAI
  private google?: GoogleGenerativeAI

  constructor() {
    // Determine which AI provider to use based on available API keys
    if (process.env.OPENAI_API_KEY) {
      this.provider = 'openai'
      this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    } else if (process.env.GOOGLE_API_KEY) {
      this.provider = 'google'
      this.google = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY)
    } else {
      this.provider = 'fallback'
    }
  }

  async generateAdCopy(companyName: string, websiteUrl: string): Promise<AdCopyResult> {
    const fallbackHeadlines = [
      `Transform Your Business with ${companyName}`,
      `Grow Faster with ${companyName}`,
      `${companyName} - Your Success Partner`
    ]

    switch (this.provider) {
      case 'openai':
        return this.generateWithOpenAI(companyName, websiteUrl, fallbackHeadlines)
      
      case 'google':
        return this.generateWithGoogle(companyName, websiteUrl, fallbackHeadlines)
      
      default:
        return {
          headlines: fallbackHeadlines,
          descriptions: [
            `Discover how ${companyName} can help you achieve your goals.`,
            `Join thousands of satisfied customers with ${companyName}.`,
            `Get started with ${companyName} today and see results.`
          ],
          callToAction: 'Learn More'
        }
    }
  }

  async generateAdImage(companyName: string, headline: string, logoUrl?: string): Promise<AdImageResult> {
    // Prefer OpenAI image generation when configured
    if (this.provider === 'openai' && this.openai) {
      try {
        const prompt = `Design a high-converting Facebook ad image for ${companyName} with the headline: "${headline}".

        Requirements:
        - Clean, modern layout; bold readable headline
        - 1200x630 aspect ratio (Facebook link ad)
        - High contrast; brand-neutral color palette unless a logo suggests otherwise
        - No text overload; keep focus on the value proposition
        ${logoUrl ? `- If possible, subtly incorporate this logo: ${logoUrl}` : ''}`

        const img = await this.openai.images.generate({
          model: 'gpt-image-1',
          prompt,
          size: '1024x1024',
          // Ask for a hosted URL when available; SDK may return url or base64
          response_format: 'url',
        } as any)

        const url = (img as any)?.data?.[0]?.url as string | undefined
        if (url) {
          return { imageUrl: url, altText: `${companyName} - ${headline}` }
        }
      } catch (e) {
        console.warn('OpenAI image generation failed; falling back to placeholder')
      }
    }

    // Fallback placeholder image
    const imageUrl = `https://via.placeholder.com/1200x630/1e40af/ffffff?text=${encodeURIComponent(headline)}`
    return { imageUrl, altText: `${companyName} - ${headline}` }
  }

  private async generateWithOpenAI(companyName: string, websiteUrl: string, fallbackHeadlines: string[]): Promise<AdCopyResult> {
    if (!this.openai) {
      return { headlines: fallbackHeadlines }
    }

    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a world-class direct response copywriter specializing in Facebook ads. Generate 3 distinct, punchy Facebook ad headlines that are designed to drive clicks and conversions. Each headline should be under 40 characters and focus on a clear benefit or emotional trigger.'
          },
          {
            role: 'user',
            content: `Generate 3 Facebook ad headlines for a company named "${companyName}" that operates at ${websiteUrl}. Make them compelling and action-oriented.`
          }
        ],
        max_tokens: 200,
        temperature: 0.8
      })

      const adCopyText = completion.choices[0].message.content || ''
      const generatedHeadlines = adCopyText.split('\n')
        .map(line => line.replace(/^\d+\.\s*/, '').trim())
        .filter(line => line.length > 0)
        .slice(0, 3)
      
      return {
        headlines: generatedHeadlines.length > 0 ? generatedHeadlines : fallbackHeadlines,
        descriptions: [
          `Discover how ${companyName} can help you achieve your goals.`,
          `Join thousands of satisfied customers with ${companyName}.`,
          `Get started with ${companyName} today and see results.`
        ],
        callToAction: 'Learn More'
      }
    } catch (error) {
      console.error('OpenAI error:', error)
      return { headlines: fallbackHeadlines }
    }
  }

  private async generateWithGoogle(companyName: string, websiteUrl: string, fallbackHeadlines: string[]): Promise<AdCopyResult> {
    if (!this.google) {
      return { headlines: fallbackHeadlines }
    }

    try {
      const model = this.google.getGenerativeModel({ model: 'gemini-1.5-flash' })
      
      const prompt = `Generate Facebook ad copy for "${companyName}" (website: ${websiteUrl}).

      Create:
      1. 3 compelling headlines (under 40 characters each)
      2. 3 ad descriptions (under 125 characters each) 
      3. 1 call-to-action button text

      Focus on:
      - High conversion potential
      - Clear value proposition
      - Emotional triggers
      - Action-oriented language
      - Mobile-friendly (short and punchy)

      Format as JSON:
      {
        "headlines": ["headline1", "headline2", "headline3"],
        "descriptions": ["desc1", "desc2", "desc3"],
        "callToAction": "Learn More"
      }`
      
      const result = await model.generateContent(prompt)
      const response = await result.response
      const text = response.text()
      
      // Try to parse JSON response
      try {
        const jsonMatch = text.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0])
          return {
            headlines: parsed.headlines || fallbackHeadlines,
            descriptions: parsed.descriptions || [
              `Discover how ${companyName} can help you achieve your goals.`,
              `Join thousands of satisfied customers with ${companyName}.`,
              `Get started with ${companyName} today and see results.`
            ],
            callToAction: parsed.callToAction || 'Learn More'
          }
        }
      } catch {
        console.warn('Could not parse JSON response, using fallback')
      }
      
      return { headlines: fallbackHeadlines }
    } catch (error) {
      console.error('Google AI error:', error)
      return { headlines: fallbackHeadlines }
    }
  }

  getProvider(): AIProvider {
    return this.provider
  }

  isConfigured(): boolean {
    return this.provider !== 'fallback'
  }
}
