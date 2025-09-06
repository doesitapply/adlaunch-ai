import { NextResponse } from 'next/server'
import { AIService } from '@/lib/ai-service'

export async function GET() {
  const aiService = new AIService()
  
  return NextResponse.json({
    provider: aiService.getProvider(),
    configured: aiService.isConfigured(),
    availableProviders: {
      openai: !!process.env.OPENAI_API_KEY,
      google: !!process.env.GOOGLE_API_KEY,
      fallback: true
    },
    environment: {
      nodeEnv: process.env.NODE_ENV,
      hasOpenAI: !!process.env.OPENAI_API_KEY,
      hasGoogle: !!process.env.GOOGLE_API_KEY
    }
  })
}
