type RequiredEnv = {
  NEXT_PUBLIC_SUPABASE_URL: string
  NEXT_PUBLIC_SUPABASE_ANON_KEY: string
}

// Optional environment variables are handled inline

function must(name: keyof RequiredEnv): string {
  const v = process.env[name as string]
  if (!v || v.length === 0) throw new Error(`Missing required env var: ${name}`)
  return v
}

export const env = {
  // Required
  NEXT_PUBLIC_SUPABASE_URL: () => must('NEXT_PUBLIC_SUPABASE_URL'),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: () => must('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
  // AI keys are optional; image generation falls back to placeholder
  OPENAI_API_KEY: () => process.env.OPENAI_API_KEY,

  // Optional
  ENCRYPTION_KEY: () => process.env.ENCRYPTION_KEY || 'default-encryption-key-for-development',
  NEXT_PUBLIC_APP_URL: () => process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  NEXT_PUBLIC_META_APP_ID: () => process.env.NEXT_PUBLIC_META_APP_ID,
  META_APP_ID: () => process.env.META_APP_ID,
  META_APP_SECRET: () => process.env.META_APP_SECRET,
  STRIPE_SECRET_KEY: () => process.env.STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET: () => process.env.STRIPE_WEBHOOK_SECRET,
  SUPABASE_WEBHOOK_SECRET: () => process.env.SUPABASE_WEBHOOK_SECRET,
} as const

export function assertServerEnv(): void {
  // Callers can use this during startup of critical routes
  env.NEXT_PUBLIC_SUPABASE_URL()
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY()
}
