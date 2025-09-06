'use client'

import { useState, useEffect } from 'react'

export const dynamic = 'force-dynamic'
import { useRouter } from 'next/navigation'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, ArrowRight, ArrowLeft, Check } from 'lucide-react'
import { toast } from 'sonner'

interface Project {
  id: string
  business_name: string
  website_url: string
  service_description: string
  target_audience: string
  offer: string
  status: string
}

const steps = [
  { id: 'business', title: 'Business Information', description: 'Tell us about your business' },
  { id: 'offer', title: 'Offer & Audience', description: 'What are you selling and to whom?' },
  { id: 'connect', title: 'Connect Facebook', description: 'Link your Facebook account for ad management' },
]

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [project, setProject] = useState<Project | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const router = useRouter()
  const params = useParams()
  const projectId = params.projectId as string
  const supabase = createClient()

  const [formData, setFormData] = useState({
    business_name: '',
    website_url: '',
    service_description: '',
    target_audience: '',
    offer: '',
  })

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .eq('id', projectId)
          .single()

        if (error) throw error
        setProject(data)
        setFormData({
          business_name: data.business_name || '',
          website_url: data.website_url || '',
          service_description: data.service_description || '',
          target_audience: data.target_audience || '',
          offer: data.offer || '',
        })
      } catch {
        toast.error('Failed to load project')
        router.push('/dashboard')
      } finally {
        setIsLoading(false)
      }
    }

    fetchProject()
  }, [projectId, supabase, router])

  const updateProject = async (updates: Partial<Project>) => {
    try {
      const { error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', projectId)

      if (error) throw error
    } catch (error: unknown) {
      toast.error('Failed to save progress')
      throw error
    }
  }

  const handleNext = async () => {
    setIsSaving(true)
    try {
      if (currentStep === 0) {
        // Save business information
        await updateProject({
          business_name: formData.business_name,
          website_url: formData.website_url,
        })
      } else if (currentStep === 1) {
        // Save offer and audience information
        await updateProject({
          service_description: formData.service_description,
          target_audience: formData.target_audience,
          offer: formData.offer,
        })
      } else if (currentStep === 2) {
        // Redirect to Facebook OAuth
        const appId = process.env.NEXT_PUBLIC_META_APP_ID
        if (!appId) {
          toast.error('Meta App ID is not configured')
          return
        }
        const facebookAuthUrl = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/auth/callback/meta`)}&scope=ads_management,ads_read,pages_show_list,business_management,pages_read_engagement&state=${projectId}`
        window.location.href = facebookAuthUrl
        return
      }

      setCurrentStep(currentStep + 1)
    } catch {
      // Error already handled in updateProject
    } finally {
      setIsSaving(false)
    }
  }

  const handleBack = () => {
    setCurrentStep(currentStep - 1)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="text-center py-12">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Project not found</h3>
            <p className="text-gray-600 mb-6">
              The project you&apos;re looking for doesn&apos;t exist or you don&apos;t have access to it.
            </p>
            <Button onClick={() => router.push('/dashboard')}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                  index <= currentStep 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {index < currentStep ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </div>
                <div className="ml-3">
                  <p className={`text-sm font-medium ${
                    index <= currentStep ? 'text-blue-600' : 'text-gray-500'
                  }`}>
                    {step.title}
                  </p>
                  <p className="text-xs text-gray-500">{step.description}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 mx-4 ${
                    index < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{steps[currentStep].title}</CardTitle>
            <CardDescription>{steps[currentStep].description}</CardDescription>
          </CardHeader>
          <CardContent>
            {currentStep === 0 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="business_name">Business Name</Label>
                  <Input
                    id="business_name"
                    value={formData.business_name}
                    onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                    placeholder="Your Business Name"
                  />
                </div>
                <div>
                  <Label htmlFor="website_url">Website URL</Label>
                  <Input
                    id="website_url"
                    type="url"
                    value={formData.website_url}
                    onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                    placeholder="https://yourwebsite.com"
                  />
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="service_description">What does your business do?</Label>
                  <Textarea
                    id="service_description"
                    value={formData.service_description}
                    onChange={(e) => setFormData({ ...formData, service_description: e.target.value })}
                    placeholder="Describe your main products or services..."
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="target_audience">Who is your ideal customer?</Label>
                  <Textarea
                    id="target_audience"
                    value={formData.target_audience}
                    onChange={(e) => setFormData({ ...formData, target_audience: e.target.value })}
                    placeholder="Describe your target audience (age, interests, demographics)..."
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="offer">What&apos;s your main offer or promotion?</Label>
                  <Textarea
                    id="offer"
                    value={formData.offer}
                    onChange={(e) => setFormData({ ...formData, offer: e.target.value })}
                    placeholder="What special offer or promotion do you want to highlight in your ads?"
                    rows={2}
                  />
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="text-center py-8">
                <h3 className="text-lg font-semibold mb-4">Connect Your Facebook Account</h3>
                <p className="text-gray-600 mb-6">
                  We need to connect to your Facebook account to create and manage your ad campaigns.
                  This is secure and we only request the minimum permissions needed.
                </p>
                <div className="bg-blue-50 p-4 rounded-lg mb-6">
                  <p className="text-sm text-blue-800">
                    <strong>Required permissions:</strong> Ad management, Page access, Business management
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentStep === 0 || isSaving}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              
              <Button
                onClick={handleNext}
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : currentStep === 2 ? (
                  'Connect Facebook'
                ) : (
                  <>
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
