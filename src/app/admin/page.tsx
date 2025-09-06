'use client'

import { useState } from 'react'

export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Loader2, Play, CheckCircle, XCircle } from 'lucide-react'
import { toast } from 'sonner'

interface Project {
  id: string
  business_name: string
  status: string
  created_at: string
}

export default function AdminPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [processingProjects, setProcessingProjects] = useState<Set<string>>(new Set())
  const supabase = createClient()

  const fetchProjects = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('id, business_name, status, created_at')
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

  const triggerAdEngine = async (projectId: string) => {
    setProcessingProjects(prev => new Set(prev).add(projectId))
    
    try {
      const response = await fetch('/api/ad-engine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to trigger ad engine')
      }

      toast.success('Ad engine completed successfully!')
      fetchProjects() // Refresh the list
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to trigger ad engine'
      toast.error(errorMessage)
    } finally {
      setProcessingProjects(prev => {
        const newSet = new Set(prev)
        newSet.delete(projectId)
        return newSet
      })
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'live':
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />
      default:
        return <div className="h-5 w-5 rounded-full bg-gray-300" />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600">Manage projects and trigger ad engine</p>
          </div>
          <Button onClick={fetchProjects} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              'Refresh Projects'
            )}
          </Button>
        </div>

        <div className="grid gap-4">
          {projects.map((project) => (
            <Card key={project.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {getStatusIcon(project.status)}
                    <div>
                      <h3 className="font-semibold">{project.business_name}</h3>
                      <p className="text-sm text-gray-500">
                        Created {new Date(project.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      project.status === 'live' ? 'bg-green-100 text-green-800' :
                      project.status === 'error' ? 'bg-red-100 text-red-800' :
                      project.status === 'generating' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {project.status}
                    </span>
                    {project.status === 'generating' && (
                      <Button
                        size="sm"
                        onClick={() => triggerAdEngine(project.id)}
                        disabled={processingProjects.has(project.id)}
                      >
                        {processingProjects.has(project.id) ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Play className="mr-2 h-4 w-4" />
                            Trigger Ad Engine
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {projects.length === 0 && !isLoading && (
          <Card>
            <CardContent className="text-center py-12">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No projects found</h3>
              <p className="text-gray-600 mb-6">
                No projects have been created yet.
              </p>
              <Button onClick={fetchProjects}>
                Refresh Projects
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
