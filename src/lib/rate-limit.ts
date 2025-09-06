type Options = {
  key: string
  limit: number
  windowMs: number
}

// Simple in-memory sliding window limiter. For multi-instance, use Redis.
const store = new Map<string, number[]>()

export function rateLimit({ key, limit, windowMs }: Options): { allowed: boolean; remaining: number } {
  const now = Date.now()
  const windowStart = now - windowMs
  const hits = (store.get(key) || []).filter((t) => t > windowStart)
  if (hits.length >= limit) {
    store.set(key, hits)
    return { allowed: false, remaining: 0 }
  }
  hits.push(now)
  store.set(key, hits)
  return { allowed: true, remaining: Math.max(0, limit - hits.length) }
}

export function ipKey(req: Request, name: string): string {
  const xf = (req.headers.get('x-forwarded-for') || '').split(',')[0]?.trim()
  const ip = xf || 'unknown'
  return `${name}:${ip}`
}

