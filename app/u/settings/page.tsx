'use client'

import { useState, useEffect } from 'react'
import UserNav from '@/components/navigation/UserNav'

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    dealership_name: '',
    language: 'en',
    closing_paragraph: '',
    description_length: 750,
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/dealer/settings')
      if (response.ok) {
        const data = await response.json()
        setSettings(data)
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const response = await fetch('/api/dealer/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })

      if (response.ok) {
        alert('Settings saved successfully!')
      } else {
        alert('Failed to save settings. Please try again.')
      }
    } catch (error) {
      console.error('Failed to save settings:', error)
      alert('Failed to save settings. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <UserNav />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserNav />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-2">
            Configure your dealership branding and description preferences
          </p>
        </div>

        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="p-8 space-y-8">
            {/* Branding Section */}
            <div className="pb-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Dealership Branding</h2>

              {/* Dealership Name */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dealership Name
                </label>
                <input
                  type="text"
                  value={settings.dealership_name}
                  onChange={(e) => setSettings({ ...settings, dealership_name: e.target.value })}
                  placeholder="e.g., Smith Auto Group"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-sm text-gray-500 mt-1">
                  This will update your organization name and appear throughout the app
                </p>
              </div>

              {/* Logo - Managed in Clerk */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-blue-900 mb-1">Dealership Logo</h3>
                <p className="text-sm text-blue-700 mb-3">
                  Your dealership logo is managed in Clerk. To update it:
                </p>
                <ol className="text-sm text-blue-700 space-y-1 ml-4 list-decimal">
                  <li>Go to <a href="https://dashboard.clerk.com" target="_blank" rel="noopener noreferrer" className="underline font-medium">Clerk Dashboard</a></li>
                  <li>Navigate to Organizations → Your Organization</li>
                  <li>Upload your logo (recommended: 3:1 aspect ratio, e.g. 300x100px)</li>
                  <li>It will automatically appear in your navigation</li>
                </ol>
              </div>
            </div>

            {/* Description Settings */}
            <div className="pb-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Description Settings</h2>

              {/* Language */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description Language
                </label>
                <select
                  value={settings.language}
                  onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish (Español)</option>
                  <option value="fr">French (Français)</option>
                  <option value="de">German (Deutsch)</option>
                </select>
                <p className="text-sm text-gray-500 mt-1">
                  AI will generate vehicle descriptions in this language
                </p>
              </div>

              {/* Length */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description Length (words)
                </label>
                <input
                  type="number"
                  value={settings.description_length}
                  onChange={(e) => setSettings({ ...settings, description_length: parseInt(e.target.value) || 750 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="100"
                  max="2000"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Suggested: 300 (short), 500 (medium), 750 (long)
                </p>
              </div>

              {/* Closing Paragraph */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Closing Paragraph
                </label>
                <textarea
                  value={settings.closing_paragraph}
                  onChange={(e) => setSettings({ ...settings, closing_paragraph: e.target.value })}
                  placeholder="This vehicle is available at our dealership..."
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-sm text-gray-500 mt-1">
                  This paragraph will be added at the end of every vehicle description
                </p>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="border-t bg-gray-50 px-8 py-4 rounded-b-lg flex justify-between items-center">
            <p className="text-sm text-gray-500">
              Changes will apply to all future descriptions
            </p>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
