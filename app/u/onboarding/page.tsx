'use client'

import { useState, useEffect } from 'react'
import { useUser, useOrganizationList } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

interface Dealer {
  id: string
  clerk_org_id: string
  dealership_name: string
}

export default function OnboardingPage() {
  const { user, isLoaded } = useUser()
  const { setActive } = useOrganizationList()
  const router = useRouter()
  const [dealers, setDealers] = useState<Dealer[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [selectedOption, setSelectedOption] = useState<'new' | string>('new')
  const [newDealershipName, setNewDealershipName] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/')
    }
  }, [isLoaded, user, router])

  useEffect(() => {
    const loadDealers = async () => {
      try {
        const response = await fetch('/api/onboarding/dealers')
        if (response.ok) {
          const data = await response.json()
          setDealers(data)
        }
      } catch (err) {
        console.error('Failed to load dealers:', err)
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      loadDealers()
    }
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      let orgId: string

      if (selectedOption === 'new') {
        if (!newDealershipName.trim()) {
          setError('Please enter a dealership name')
          setSubmitting(false)
          return
        }

        // Create new org and dealer
        const response = await fetch('/api/onboarding/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dealershipName: newDealershipName }),
        })

        const data = await response.json()

        if (!response.ok) {
          // Show detailed error from API
          throw new Error(data.details || data.error || 'Failed to create dealership')
        }

        orgId = data.organization.id
      } else {
        // Join existing org
        const response = await fetch('/api/onboarding/join', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orgId: selectedOption }),
        })

        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.details || data.error || 'Failed to join dealership')
        }

        orgId = selectedOption
      }

      // Set the active organization in Clerk before redirecting
      if (setActive) {
        await setActive({ organization: orgId })
      }

      // Small delay to ensure Clerk updates the session
      await new Promise(resolve => setTimeout(resolve, 500))

      // Navigate using Next.js router
      router.push('/u/generate')
    } catch (err: any) {
      console.error('Onboarding error:', err)
      setError(err.message || 'Something went wrong. Please try again.')
      setSubmitting(false)
    }
  }

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome to DealerDescriptionsPro!</h1>
            <p className="text-gray-600">Let's get you set up with your dealership</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Dealer Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Select or Create Dealership
              </label>
              <select
                value={selectedOption}
                onChange={(e) => setSelectedOption(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
              >
                <option value="new">→ Create New Dealership</option>
                {dealers.map((dealer) => (
                  <option key={dealer.id} value={dealer.clerk_org_id}>
                    {dealer.dealership_name || dealer.clerk_org_id}
                  </option>
                ))}
              </select>
            </div>

            {/* New Dealership Name Input - FIXED: Dark text, white background */}
            {selectedOption === 'new' && (
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Dealership Name
                </label>
                <input
                  type="text"
                  value={newDealershipName}
                  onChange={(e) => setNewDealershipName(e.target.value)}
                  placeholder="e.g., Smith Auto Group"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white placeholder-gray-400"
                  style={{ color: '#111827' }}
                  required
                />
                <p className="text-sm text-gray-600 mt-1">
                  This will be displayed throughout the app and in your vehicle descriptions
                </p>
              </div>
            )}

            {/* Error Message - FIXED: Better error display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                <p className="text-sm font-semibold text-red-800">Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium text-base"
            >
              {submitting
                ? 'Setting up...'
                : selectedOption === 'new'
                  ? 'Create Dealership'
                  : 'Join Dealership'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            <p>
              Need help? Contact support at{' '}
              <a href="mailto:support@dealerdescriptionspro.com" className="text-blue-600 hover:underline">
                support@dealerdescriptionspro.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
