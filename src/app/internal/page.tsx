'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, Copy, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import Image from 'next/image'

interface Prospect {
  id: string
  website_url: string
  company_name: string
  logo_url: string | null
  generated_ad_image_url: string | null
  generated_ad_copy: {
    headlines: string[]
  }
}

export default function InternalPage() {
  const [prospect, setProspect] = useState<Prospect | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<{ url: string }>()

  const onSubmit = async (data: { url: string }) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/generate-prospect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ websiteUrl: data.url }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to generate prospect')
      }

      setProspect(result)
      toast.success('Prospect generated successfully!')
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate prospect'
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard!')
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">AdLaunch.ai Internal Tool</h1>
          <p className="text-gray-600 mt-2">Generate ad mockups and copy for prospect outreach</p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Generate Prospect</CardTitle>
            <CardDescription>
              Enter a website URL to generate ad mockups and copy
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="url">Website URL</Label>
                <Input
                  id="url"
                  type="url"
                  placeholder="https://example.com"
                  {...register('url', { 
                    required: 'URL is required',
                    pattern: {
                      value: /^https?:\/\/.+/,
                      message: 'Please enter a valid URL'
                    }
                  })}
                />
                {errors.url && (
                  <p className="text-sm text-red-600 mt-1">{errors.url.message}</p>
                )}
              </div>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate Prospect'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {prospect && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Generated Ad Creative</CardTitle>
                <CardDescription>
                  Company: {prospect.company_name}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {prospect.generated_ad_image_url ? (
                  <div className="space-y-4">
                    <Image
                      src={prospect.generated_ad_image_url}
                      alt="Generated ad"
                      width={400}
                      height={300}
                      className="w-full max-w-md mx-auto rounded-lg shadow-lg"
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(prospect.generated_ad_image_url!, '_blank')}
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View Full Size
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500">No image generated</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Generated Ad Copy</CardTitle>
                <CardDescription>
                  Click to copy any headline to clipboard
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {prospect.generated_ad_copy.headlines.map((headline, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <span className="font-medium">{headline}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(headline)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Prospect Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Website URL</Label>
                    <p className="text-sm">{prospect.website_url}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Company Name</Label>
                    <p className="text-sm">{prospect.company_name}</p>
                  </div>
                  {prospect.logo_url && (
                    <div className="md:col-span-2">
                      <Label className="text-sm font-medium text-gray-500">Logo URL</Label>
                      <p className="text-sm break-all">{prospect.logo_url}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
