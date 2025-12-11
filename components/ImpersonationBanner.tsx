'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ImpersonationBanner() {
  const [impersonating, setImpersonating] = useState<string | null>(null)
  const [exiting, setExiting] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check if impersonating by reading the cookie
    const cookies = document.cookie.split(';')
    const dealerNameCookie = cookies.find(c => c.trim().startsWith('impersonating_dealer_name='))

    if (dealerNameCookie) {
      const dealerName = dealerNameCookie.split('=')[1]
      setImpersonating(decodeURIComponent(dealerName))
    }
  }, [])

  const handleExit = async () => {
    setExiting(true)
    try {
      const response = await fetch('/api/admin/impersonate', {
        method: 'DELETE',
      })

      if (response.ok) {
        // Redirect back to admin dealers page
        window.location.href = '/a/dealers'
      } else {
        alert('Failed to exit impersonation')
        setExiting(false)
      }
    } catch (error) {
      console.error('Failed to exit impersonation:', error)
      alert('Failed to exit impersonation')
      setExiting(false)
    }
  }

  if (!impersonating) return null

  return (
    <div className="bg-amber-100 border-b-2 border-amber-300 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-amber-500 text-white px-2 py-1 rounded text-xs font-bold">
            ADMIN VIEW
          </div>
          <span className="text-amber-900 font-medium">
            Viewing as: <strong>{impersonating}</strong>
          </span>
        </div>
        <button
          onClick={handleExit}
          disabled={exiting}
          className="px-4 py-2 bg-amber-600 text-white rounded hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
        >
          {exiting ? 'Exiting...' : 'Exit Impersonation'}
        </button>
      </div>
    </div>
  )
}
