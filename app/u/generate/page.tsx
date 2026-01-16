'use client'

import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import UserNav from '@/components/navigation/UserNav'

export default function GeneratePage() {
  const { user } = useUser()
  const [vehicleDetails, setVehicleDetails] = useState('')
  const [specialNotes, setSpecialNotes] = useState('')
  const [generating, setGenerating] = useState(false)
  const [generatedDescription, setGeneratedDescription] = useState('')

  const handleGenerate = async () => {
    setGenerating(true)
    setGeneratedDescription('')

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicleDetails, specialNotes }),
      })

      const data = await response.json()

      if (data.description) {
        setGeneratedDescription(data.description)
      } else if (data.error) {
        alert(data.error)
      }
    } catch (error) {
      console.error('Error generating description:', error)
      alert('Failed to generate description. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  const handleStartOver = () => {
    setVehicleDetails('')
    setSpecialNotes('')
    setGeneratedDescription('')
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedDescription)
    alert('Description copied to clipboard!')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserNav />

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-6">
          {/* Vehicle Details Field */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-2">
              Vehicle Details
            </label>
            <textarea
              value={vehicleDetails}
              onChange={(e) => setVehicleDetails(e.target.value)}
              placeholder="Paste from your website or DMS — year, make, model, mileage, colors, features, etc."
              rows={8}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base resize-none bg-white text-gray-900 placeholder-gray-400"
            />
            <p className="text-sm text-gray-600 mt-1">
              Paste from your website or DMS — year, make, model, mileage, etc.
            </p>
          </div>

          {/* Special Notes Field */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-2">
              Special Notes
            </label>
            <textarea
              value={specialNotes}
              onChange={(e) => setSpecialNotes(e.target.value)}
              placeholder="One-owner, clean Carfax, service records, condition notes, etc."
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base resize-none bg-white text-gray-900 placeholder-gray-400"
            />
            <p className="text-sm text-gray-600 mt-1">
              Optional: history, condition, features to highlight
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleGenerate}
              disabled={generating || !vehicleDetails.trim()}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium text-base"
            >
              {generating ? 'Generating...' : 'Generate Description'}
            </button>
            <button
              onClick={handleStartOver}
              disabled={generating}
              className="px-8 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed font-medium text-base"
            >
              Start Over
            </button>
          </div>

          {/* Output Card */}
          {(generatedDescription || generating) && (
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
              <div className="border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900">Generated Description</h2>
                {generatedDescription && (
                  <button
                    onClick={copyToClipboard}
                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 font-medium"
                  >
                    Copy
                  </button>
                )}
              </div>

              <div className="px-6 py-6">
                {generating && (
                  <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <p className="text-gray-700 mt-4">Generating your description...</p>
                  </div>
                )}

                {generatedDescription && !generating && (
                  <>
                    <div className="prose max-w-none">
                      <p className="text-gray-900 leading-relaxed whitespace-pre-wrap">
                        {generatedDescription}
                      </p>
                    </div>
                    <p className="text-sm text-gray-500 mt-4">
                      {generatedDescription.length.toLocaleString()} characters
                    </p>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
