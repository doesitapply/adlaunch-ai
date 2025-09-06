// Optional Sentry bootstrap without adding hard dependency.
// Next.js calls register() on the server at startup.

export async function register() {
  if (!process.env.SENTRY_DSN) return
  try {
    const dynamicImport = new Function('m', 'return import(m)') as (m: string) => Promise<unknown>
    const sentry = await dynamicImport('@sentry/nextjs')
    if (sentry && typeof sentry === 'object' && 'init' in sentry) {
      (sentry as { init: (config: unknown) => void }).init({
        dsn: process.env.SENTRY_DSN,
        tracesSampleRate: 0.1,
      })
      console.log('Sentry initialized')
    }
  } catch {
    console.warn('Sentry not installed or failed to init; continuing without it.')
  }
}

