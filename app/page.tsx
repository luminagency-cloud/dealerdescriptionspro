'use client'

import { SignInButton, SignUpButton, useUser, useOrganization } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function Home() {
  const { isSignedIn, isLoaded, user } = useUser()
  const { organization } = useOrganization()
  const router = useRouter()

  // Redirect authenticated users to appropriate dashboard
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      // Check if user has an organization
      const hasOrg = user?.organizationMemberships && user.organizationMemberships.length > 0

      if (hasOrg) {
        const ADMIN_ORG_ID = process.env.NEXT_PUBLIC_ADMIN_ORG_ID || ''

        // Check if user is a member of the admin org (in ANY of their organizations)
        // This matches the server-side logic in all admin API routes
        const isAdmin = ADMIN_ORG_ID && user.organizationMemberships?.some(
          membership => membership.organization.id === ADMIN_ORG_ID
        )

        // Debug logging
        console.log('ADMIN_ORG_ID:', ADMIN_ORG_ID)
        console.log('User organizations:', user.organizationMemberships?.map(m => ({
          id: m.organization.id,
          name: m.organization.name
        })))
        console.log('Is admin?', isAdmin)

        if (isAdmin) {
          router.push('/a/dealers')
        } else {
          router.push('/u/generate')
        }
      } else {
        router.push('/u/onboarding')
      }
    }
  }, [isLoaded, isSignedIn, user, organization, router])

  // Show loading state while checking auth
  if (!isLoaded) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  }

  // Show loading while redirecting authenticated users
  if (isSignedIn) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary-600">DealerDescriptionsPro</h1>
            </div>
            <div className="flex items-center gap-4">
              <SignInButton mode="modal">
                <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900">
                  Sign In
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700">
                  Get Started
                </button>
              </SignUpButton>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Generate Compelling Vehicle Descriptions
            <span className="block text-primary-600 mt-2">With AI-Powered Precision</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Transform your inventory data into engaging, sales-driven descriptions that convert.
            DealerDescriptionsPro uses AI to help auto dealers create compelling vehicle listings in seconds.
          </p>
          <SignUpButton mode="modal">
            <button className="px-8 py-4 text-lg font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 shadow-lg hover:shadow-xl transition-all">
              Start Free Trial
            </button>
          </SignUpButton>
        </div>

        {/* Features */}
        <div className="mt-20 grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-md">
            <div className="text-3xl mb-4">🚗</div>
            <h3 className="text-xl font-semibold mb-2">Inventory Integration</h3>
            <p className="text-gray-600">
              Use your existing vehicle data to generate accurate, detailed descriptions
            </p>
          </div>
          <div className="bg-white p-8 rounded-xl shadow-md">
            <div className="text-3xl mb-4">⚡</div>
            <h3 className="text-xl font-semibold mb-2">Lightning Fast</h3>
            <p className="text-gray-600">
              Generate professional descriptions in seconds, not hours
            </p>
          </div>
          <div className="bg-white p-8 rounded-xl shadow-md">
            <div className="text-3xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold mb-2">Customizable</h3>
            <p className="text-gray-600">
              Set your parameters and tone to match your dealership's brand
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
