'use client'

import { UserButton, useUser, useClerk } from '@clerk/nextjs'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

interface DealerInfo {
  dealership_name: string
  logo_url: string | null
}

export default function UserNav() {
  const pathname = usePathname()
  const { user } = useUser()
  const [dealerInfo, setDealerInfo] = useState<DealerInfo | null>(null)
  // Future-proof: Check for /a/ and /u/ with trailing slash to avoid conflicts
  // e.g., won't match /advisors or /users
  const isAdmin = pathname?.startsWith('/a/')
  const isUser = pathname?.startsWith('/u/')

  useEffect(() => {
    // Fetch dealer info for branding
    const fetchDealerInfo = async () => {
      try {
        const response = await fetch('/api/dealer/info')
        if (response.ok) {
          const data = await response.json()
          setDealerInfo(data)
        }
      } catch (error) {
        console.error('Failed to fetch dealer info:', error)
      }
    }

    if (!isAdmin && user) {
      fetchDealerInfo()
    }
  }, [user, isAdmin])

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left: App Name/Link */}
          <div className="flex items-center gap-4">
            <Link href={isAdmin ? '/a/dealers' : '/u/generate'} className="text-xl font-bold text-gray-900">
              {isAdmin ? 'Admin Panel' : 'DealerDescriptionsPro'}
            </Link>
          </div>

          {/* Center: Navigation Links */}
          <div className="flex items-center gap-6">
            {isAdmin ? (
              <>
                <Link
                  href="/a/dealers"
                  className={`text-sm font-medium transition-colors ${
                    pathname === '/a/dealers'
                      ? 'text-blue-600'
                      : 'text-gray-700 hover:text-blue-600'
                  }`}
                >
                  Dealers
                </Link>
                <Link
                  href="/a/logs"
                  className={`text-sm font-medium transition-colors ${
                    pathname === '/a/logs'
                      ? 'text-blue-600'
                      : 'text-gray-700 hover:text-blue-600'
                  }`}
                >
                  Logs
                </Link>
                <Link
                  href="/a/settings"
                  className={`text-sm font-medium transition-colors ${
                    pathname === '/a/settings'
                      ? 'text-blue-600'
                      : 'text-gray-700 hover:text-blue-600'
                  }`}
                >
                  Settings
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/u/generate"
                  className={`text-sm font-medium transition-colors ${
                    pathname === '/u/generate'
                      ? 'text-blue-600'
                      : 'text-gray-700 hover:text-blue-600'
                  }`}
                >
                  Generate
                </Link>
                <Link
                  href="/u/settings"
                  className={`text-sm font-medium transition-colors ${
                    pathname === '/u/settings'
                      ? 'text-blue-600'
                      : 'text-gray-700 hover:text-blue-600'
                  }`}
                >
                  Settings
                </Link>
              </>
            )}
          </div>

          {/* Right: Dealer Logo/Name + User Button */}
          <div className="flex items-center gap-4">
            {/* Dealer Branding (User routes only) */}
            {!isAdmin && dealerInfo && (
              <div className="flex items-center gap-3 pr-4 border-r border-gray-200">
                {dealerInfo.logo_url ? (
                  <img
                    src={dealerInfo.logo_url}
                    alt={dealerInfo.dealership_name || 'Dealership logo'}
                    className="h-10 w-auto object-contain"
                    onError={(e) => {
                      // Fallback to text if image fails to load
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ) : (
                  <span className="text-sm font-semibold text-gray-700">
                    {dealerInfo.dealership_name || 'DealerDescriptionsPro'}
                  </span>
                )}
              </div>
            )}

            {/* User Button with Logout */}
            <UserButton
              afterSignOutUrl="/"
              afterMultiSessionSingleSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: "w-10 h-10"
                }
              }}
            />
          </div>
        </div>
      </div>
    </nav>
  )
}
