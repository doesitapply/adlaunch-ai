"use client"

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import Image from 'next/image'

type Prospect = {
  id: string
  website_url: string
  company_name: string
  logo_url: string | null
  generated_ad_image_url: string | null
  generated_ad_copy: { headlines: string[] }
}

export default function TryFreeForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<Prospect | null>(null)
  const { register, handleSubmit } = useForm<{ email: string; url: string }>()

  const onSubmit = async (data: { email: string; url: string }) => {
    setIsLoading(true)
    setResult(null)
    try {
      const res = await fetch('/api/free-trial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.email, websiteUrl: data.url }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to generate demo')
      setResult(json)
      toast.success('Demo generated!')
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'Something went wrong'
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Try It Free</CardTitle>
        <CardDescription>Generate a sample ad mockup in seconds—no signup.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3 md:grid-cols-3">
          <Input placeholder="your@email.com" type="email" required {...register('email')} />
          <Input placeholder="https://yourwebsite.com" type="url" required {...register('url')} />
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin"/>Generating...</>) : 'Generate Demo'}
          </Button>
        </form>

        {result && (
          <div className="mt-6 space-y-4">
            {result.generated_ad_image_url ? (
              <Image src={result.generated_ad_image_url} alt="Ad" width={400} height={300} className="rounded-lg border" />
            ) : (
              <p className="text-sm text-gray-600">No image generated (demo mode).</p>
            )}
            <div className="space-y-2">
              <p className="text-sm font-medium">Headlines</p>
              {result.generated_ad_copy.headlines.map((h, i) => (
                <div key={i} className="p-2 rounded bg-gray-50 text-sm">{h}</div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

