'use client'

import { useState } from 'react'

interface DealerSyncBannerProps {
  onRetry?: () => void
  error?: string
}

/**
 * Banner shown when user has an org but no dealer record.
 * Allows them to retry the sync process.
 */
export default function DealerSyncBanner({ onRetry, error }: DealerSyncBannerProps) {
  const [retrying, setRetrying] = useState(false)

  const handleRetry = async () => {
    setRetrying(true)

    try {
      const response = await fetch('/api/sync-dealer', {
        method: 'POST',
      })

      const data = await response.json()

      if (response.ok && data.success) {
        // Success! Reload the page to refresh state
        window.location.reload()
      } else {
        alert(data.message || data.error || 'Sync failed. Please contact support.')
        setRetrying(false)
      }
    } catch (err) {
      console.error('Sync retry failed:', err)
      alert('Sync failed. Please contact support.')
      setRetrying(false)
    }

    if (onRetry) {
      onRetry()
    }
  }

  return (
    <div className="bg-yellow-50 border-b border-yellow-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg
                  className="h-6 w-6 text-yellow-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Dealer Setup Incomplete
                </h3>
                <div className="mt-1 text-sm text-yellow-700">
                  <p>
                    Your organization is missing a dealer record in our system. This might happen
                    if the initial setup was interrupted.
                  </p>
                  {error && (
                    <p className="mt-1 text-xs font-mono bg-yellow-100 p-2 rounded">
                      Error: {error}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="ml-4 flex-shrink-0">
            <button
              onClick={handleRetry}
              disabled={retrying}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-yellow-700 bg-yellow-100 hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {retrying ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-yellow-700"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Retrying...
                </>
              ) : (
                'Retry Setup'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
