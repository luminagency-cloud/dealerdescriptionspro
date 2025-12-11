'use client'

import { useEffect, useState } from 'react'

interface ErrorEvent {
  message: string
  details?: any
  timestamp: number
}

export default function DevErrorDisplay() {
  const [errors, setErrors] = useState<ErrorEvent[]>([])
  const [isVisible, setIsVisible] = useState(true)

  // Only show in development
  const isDev = process.env.NODE_ENV === 'development'

  useEffect(() => {
    if (!isDev) return

    // Intercept fetch errors globally
    const originalFetch = window.fetch
    window.fetch = async (...args) => {
      try {
        const response = await originalFetch(...args)

        // Clone the response so we can read it
        const clonedResponse = response.clone()

        if (!response.ok) {
          try {
            const errorData = await clonedResponse.json()
            setErrors(prev => [...prev, {
              message: `${response.status} ${response.statusText} - ${args[0]}`,
              details: errorData,
              timestamp: Date.now()
            }])
          } catch {
            setErrors(prev => [...prev, {
              message: `${response.status} ${response.statusText} - ${args[0]}`,
              timestamp: Date.now()
            }])
          }
        }

        return response
      } catch (error) {
        setErrors(prev => [...prev, {
          message: `Network error - ${args[0]}`,
          details: error,
          timestamp: Date.now()
        }])
        throw error
      }
    }

    // Intercept console.error
    const originalError = console.error
    console.error = (...args) => {
      setErrors(prev => [...prev, {
        message: 'Console Error',
        details: args,
        timestamp: Date.now()
      }])
      originalError(...args)
    }

    return () => {
      window.fetch = originalFetch
      console.error = originalError
    }
  }, [isDev])

  if (!isDev || errors.length === 0) return null

  return (
    <div className={`fixed bottom-4 right-4 z-50 transition-all ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <div className="bg-red-50 border-2 border-red-500 rounded-lg shadow-xl max-w-2xl max-h-96 overflow-auto">
        <div className="sticky top-0 bg-red-600 text-white px-4 py-2 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="font-bold">🔴 DEV ERRORS ({errors.length})</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setErrors([])}
              className="px-2 py-1 bg-red-700 hover:bg-red-800 rounded text-xs font-medium"
            >
              Clear
            </button>
            <button
              onClick={() => setIsVisible(!isVisible)}
              className="px-2 py-1 bg-red-700 hover:bg-red-800 rounded text-xs font-medium"
            >
              {isVisible ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <div className="p-4 space-y-3">
          {errors.map((error, idx) => (
            <div key={idx} className="bg-white border border-red-300 rounded p-3 text-sm">
              <div className="font-bold text-red-900 mb-1">{error.message}</div>
              {error.details && (
                <pre className="text-xs text-red-700 bg-red-50 p-2 rounded overflow-x-auto mt-2">
                  {JSON.stringify(error.details, null, 2)}
                </pre>
              )}
              <div className="text-xs text-gray-500 mt-1">
                {new Date(error.timestamp).toLocaleTimeString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
