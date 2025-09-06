'use client'

import { useEffect, useState } from 'react'

export const dynamic = 'force-dynamic'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, Plus, ExternalLink, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

interface Project {
  id: string
  status: string
  business_name: string
  website_url: string
  created_at: string
  meta_campaign_id?: string
  meta_ad_id?: string
}

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<{ id: string; user_metadata?: { full_name?: string } } | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)
    }

    getUser()
  }, [router, supabase.auth])

  useEffect(() => {
    if (!user) return

    const fetchProjects = async () => {
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (error) throw error
        setProjects(data || [])
    } catch (error: unknown) {
      toast.error('Failed to fetch projects')
      console.error(error)
    } finally {
        setIsLoading(false)
      }
    }

    fetchProjects()
  }, [user, supabase])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_payment':
        return <Badge variant="outline" className="text-yellow-600">Pending Payment</Badge>
      case 'onboarding':
        return <Badge variant="outline" className="text-blue-600">Onboarding</Badge>
      case 'generating':
        return <Badge variant="outline" className="text-purple-600">Generating</Badge>
      case 'live':
        return <Badge variant="outline" className="text-green-600">Live</Badge>
      case 'error':
        return <Badge variant="outline" className="text-red-600">Error</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'live':
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'generating':
        return <Clock className="h-5 w-5 text-purple-600" />
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-600" />
      default:
        return <Clock className="h-5 w-5 text-gray-600" />
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Welcome back, {user?.user_metadata?.full_name || 'User'}!</p>
          </div>
          <div className="flex gap-4">
            <Link href="/pricing">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Campaign
              </Button>
            </Link>
            <Button variant="outline" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        </div>

        {projects.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No campaigns yet</h3>
              <p className="text-gray-600 mb-6">
                Get started by creating your first automated ad campaign.
              </p>
              <Link href="/pricing">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Campaign
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {projects.map((project) => (
              <Card key={project.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">{project.business_name}</CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <ExternalLink className="h-4 w-4" />
                        <a 
                          href={project.website_url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="hover:underline"
                        >
                          {project.website_url}
                        </a>
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(project.status)}
                      {getStatusBadge(project.status)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">
                      Created {new Date(project.created_at).toLocaleDateString()}
                    </p>
                    {project.status === 'onboarding' && (
                      <Link href={`/onboarding/${project.id}`}>
                        <Button variant="outline" size="sm">
                          Continue Setup
                        </Button>
                      </Link>
                    )}
                    {project.status === 'live' && project.meta_campaign_id && (
                      <Button variant="outline" size="sm" asChild>
                        <a 
                          href={`https://www.facebook.com/adsmanager/manage/campaigns/${project.meta_campaign_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View in Facebook
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
