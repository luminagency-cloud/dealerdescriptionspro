'use client'

import { useState, useEffect } from 'react'
import { useUser, useOrganizationList } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

export default function OnboardingPage() {
  const { user, isLoaded } = useUser()
  // Joining a dealership takes an invitation. Clerk matches it to the user's verified email.
  const { isLoaded: orgsLoaded, setActive, userInvitations, userMemberships } = useOrganizationList({
    userInvitations: { status: 'pending', pageSize: 50 },
    userMemberships: { pageSize: 50 },
  })
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [newDealershipName, setNewDealershipName] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/')
    }
  }, [isLoaded, user, router])

  const invitations = userInvitations?.data ?? []
  const memberships = userMemberships?.data ?? []
  const choice =
    selectedOption ??
    (invitations[0] ? `invite:${invitations[0].id}` : memberships[0] ? `member:${memberships[0].organization.id}` : 'new')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      let orgId: string

      if (choice === 'new') {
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
      } else if (choice.startsWith('invite:')) {
        const invitation = invitations.find((i) => `invite:${i.id}` === choice)
        if (!invitation) throw new Error('That invitation is no longer available. Refresh and try again.')
        await invitation.accept()
        orgId = invitation.publicOrganizationData.id
      } else {
        orgId = choice.slice('member:'.length)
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

  if (!isLoaded || !orgsLoaded || userInvitations?.isLoading || userMemberships?.isLoading) {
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
                value={choice}
                onChange={(e) => setSelectedOption(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
              >
                <option value="new">→ Create New Dealership</option>
                {invitations.map((invitation) => (
                  <option key={invitation.id} value={`invite:${invitation.id}`}>
                    Join {invitation.publicOrganizationData.name}
                  </option>
                ))}
                {memberships.map(({ organization }) => (
                  <option key={organization.id} value={`member:${organization.id}`}>
                    {organization.name}
                  </option>
                ))}
              </select>
              <p className="text-sm text-gray-600 mt-1">
                Joining an existing dealership? Ask them or support for an invitation to your email address.
              </p>
            </div>

            {/* New Dealership Name Input - FIXED: Dark text, white background */}
            {choice === 'new' && (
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
                : choice === 'new'
                  ? 'Create Dealership'
                  : choice.startsWith('invite:')
                    ? 'Join Dealership'
                    : 'Continue'}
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
