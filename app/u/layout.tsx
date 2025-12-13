'use client'

import { useEffect, useState } from 'react'
import { useUser, useOrganization } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import DealerSyncBanner from '@/components/DealerSyncBanner'

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoaded: userLoaded } = useUser()
  const { organization, isLoaded: orgLoaded } = useOrganization()
  const router = useRouter()
  const [syncError, setSyncError] = useState<string | null>(null)
  const [checkComplete, setCheckComplete] = useState(false)

  useEffect(() => {
    async function checkOnce() {
      // Wait for Clerk to load
      if (!userLoaded || !orgLoaded) return
      
      // Already checked this session
      if (checkComplete) return

      // User must be authenticated
      if (!user) {
        router.push('/')
        return
      }

      // Check if user has an organization
      const hasOrg = user.organizationMemberships && user.organizationMemberships.length > 0

      if (!hasOrg || !organization) {
        // No org - redirect to onboarding (unless already there)
        if (!window.location.pathname.includes('/onboarding')) {
          router.push('/u/onboarding')
        }
        setCheckComplete(true)
        return
      }

      // User has an org - verify dealer record exists (ONE TIME CHECK)
      try {
        const response = await fetch('/api/sync-dealer', {
          method: 'POST',
        })

        const data = await response.json()

        if (!response.ok) {
          // Sync failed - show error banner
          setSyncError(data.message || data.error || 'Failed to verify dealer record')
        } else if (data.dealerCreated) {
          // Dealer was just created - log success
          console.log('[SYNC] Dealer record created on login')
        }
      } catch (error) {
        console.error('Dealer sync check failed:', error)
        setSyncError('Unable to verify dealer record. Please refresh or contact support.')
      }

      setCheckComplete(true)
    }

    checkOnce()
  }, [user, userLoaded, organization, orgLoaded, router, checkComplete])

  // Show loading state only while initial auth is loading
  if (!userLoaded || !orgLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      {syncError && <DealerSyncBanner error={syncError} />}
      {children}
    </>
  )
}
