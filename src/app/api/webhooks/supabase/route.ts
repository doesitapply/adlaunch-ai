import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { env } from '@/lib/env'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const secret = env.SUPABASE_WEBHOOK_SECRET()
    // Verify signature if secret configured
    let body: unknown
    if (secret) {
      const raw = await req.text()
      const sigHeader = req.headers.get('x-supabase-signature') || ''
      const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex')
      const provided = sigHeader.startsWith('sha256=') ? sigHeader.slice(7) : sigHeader
      if (expected !== provided) {
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
      }
      // parse after verification
      body = JSON.parse(raw)
    } else {
      body = await req.json()
    }
    
    // Verify this is a Supabase webhook (you might want to add proper verification)
    if (typeof body !== 'object' || body === null || 
        !('type' in body) || !('table' in body) ||
        body.type !== 'UPDATE' || body.table !== 'projects') {
      return NextResponse.json({ received: true })
    }

    const { record, old_record } = body as unknown as { record: unknown; old_record: unknown }
    
    // Check if status changed to 'generating'
    if (typeof record === 'object' && record !== null && 'status' in record &&
        typeof old_record === 'object' && old_record !== null && 'status' in old_record &&
        record.status === 'generating' && old_record.status !== 'generating') {
      console.log('Project status changed to generating, triggering ad engine:', (record as unknown as { id: unknown }).id)
      
      // Trigger the ad engine
      try {
        const adEngineResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/ad-engine`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            projectId: (record as unknown as { id: unknown }).id,
          }),
        })

        if (!adEngineResponse.ok) {
          const errorData = await adEngineResponse.json()
          console.error('Ad engine failed:', errorData)
        } else {
          console.log('Ad engine completed successfully for project:', (record as unknown as { id: unknown }).id)
        }
      } catch (error) {
        console.error('Failed to trigger ad engine:', error)
      }
    }

    return NextResponse.json({ received: true })
  } catch (error: unknown) {
    console.error('Supabase webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}
