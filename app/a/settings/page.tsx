'use client'

import { useState, useEffect } from 'react'
import UserNav from '@/components/navigation/UserNav'

interface Prompt {
  id: string
  name: string
  content: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export default function AdminSettingsPage() {
  const [prompt, setPrompt] = useState<Prompt | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    loadPrompt()
  }, [])

  const loadPrompt = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/settings/prompt')
      if (response.ok) {
        const data = await response.json()
        setPrompt(data)
      } else {
        const errorData = await response.json()
        console.error('Failed to load prompt:', response.status, errorData)

        // If no prompt exists, create a blank one to allow editing
        if (response.status === 500 || response.status === 404) {
          setPrompt({
            id: '',
            name: 'Master Prompt',
            content: '',
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          setMessage({ type: 'error', text: errorData.error || 'No prompt found. Please create one below.' })
        } else {
          setMessage({ type: 'error', text: errorData.error || 'Failed to load prompt. Check console for details.' })
        }
      }
    } catch (error) {
      console.error('Failed to load prompt:', error)
      setMessage({ type: 'error', text: 'Failed to load prompt. Check console for details.' })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!prompt) return

    setSaving(true)
    setMessage(null)

    try {
      const response = await fetch('/api/admin/settings/prompt', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: prompt.content }),
      })

      if (response.ok) {
        setMessage({ type: 'success', text: 'Prompt saved successfully!' })
      } else {
        const error = await response.json()
        setMessage({ type: 'error', text: error.error || 'Failed to save prompt' })
      }
    } catch (error) {
      console.error('Failed to save prompt:', error)
      setMessage({ type: 'error', text: 'Failed to save prompt' })
    } finally {
      setSaving(false)
    }
  }

  const handleSyncDealers = async () => {
    setSyncing(true)
    setMessage(null)

    try {
      const response = await fetch('/api/admin/sync-dealers', {
        method: 'POST',
      })

      if (response.ok) {
        const data = await response.json()
        setMessage({ type: 'success', text: data.message || 'Dealers synced successfully!' })
      } else {
        const error = await response.json()
        setMessage({ type: 'error', text: error.error || 'Failed to sync dealers' })
      }
    } catch (error) {
      console.error('Failed to sync dealers:', error)
      setMessage({ type: 'error', text: 'Failed to sync dealers' })
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserNav />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Settings</h1>
          <p className="text-gray-600 mt-2">
            Platform-wide configuration and settings
          </p>
        </div>

        {message && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              message.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {message.text}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-lg shadow border border-gray-200 p-8">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-600">Loading settings...</span>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* System Prompt */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-gray-900">System Prompt</h2>
                <p className="text-sm text-gray-600 mt-1">
                  The AI prompt template used for generating vehicle descriptions. Use placeholders:
                </p>
                <div className="mt-2 bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-900 font-mono">
                    <strong>Available placeholders:</strong>
                  </p>
                  <ul className="text-sm text-blue-800 mt-2 space-y-1 font-mono">
                    <li>• {`{{CLOSING_PARAGRAPH}}`} - Dealer's custom closing text</li>
                    <li>• {`{{DESCRIPTION_LENGTH}}`} - Target character count</li>
                  </ul>
                </div>
              </div>

              <textarea
                value={prompt?.content || ''}
                onChange={(e) => setPrompt(prompt ? { ...prompt, content: e.target.value } : null)}
                rows={20}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm bg-gray-50 text-gray-900"
                placeholder="Enter system prompt..."
              />

              <div className="mt-4 flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Last updated: {prompt?.updated_at ? new Date(prompt.updated_at).toLocaleString() : 'Never'}
                </div>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>

            {/* Database Sync */}
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Database Sync</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Synchronize Clerk organizations with dealer records in the database
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-900">
                  <strong>When to use this:</strong>
                </p>
                <ul className="text-sm text-blue-800 mt-2 space-y-1">
                  <li>• Dealers added directly in Clerk aren't showing in the Admin area</li>
                  <li>• After manually creating organizations in Clerk dashboard</li>
                  <li>• When webhook sync fails or is delayed</li>
                </ul>
              </div>

              <button
                onClick={handleSyncDealers}
                disabled={syncing}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {syncing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Syncing...
                  </>
                ) : (
                  'Sync Dealers from Clerk'
                )}
              </button>
            </div>

            {/* Future Settings Sections */}
            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <p className="text-gray-500">Additional admin settings will appear here</p>
              <p className="text-sm text-gray-400 mt-1">
                API keys, usage limits, billing settings, etc.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
