'use client'

import { useState, useEffect } from 'react'
import UserNav from '@/components/navigation/UserNav'

interface Dealer {
  id: string
  clerk_org_id: string
  name: string
  dealership_name: string
  description_length: number
  status: 'active' | 'inactive'
  created_at: string
  generation_count?: number
}

export default function AdminDealersPage() {
  const [dealers, setDealers] = useState<Dealer[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDealers()
  }, [])

  const loadDealers = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/dealers')
      if (response.ok) {
        const data = await response.json()
        setDealers(data)
      }
    } catch (error) {
      console.error('Failed to load dealers:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserNav />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dealer Management</h1>
          <p className="text-gray-600 mt-2">
            View and manage all dealers on the platform
          </p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="text-sm font-medium text-gray-600">Total Dealers</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">{dealers.length}</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="text-sm font-medium text-gray-600">Active Dealers</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              {dealers.filter(d => d.status === 'active').length}
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="text-sm font-medium text-gray-600">Total Generations</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              {dealers.reduce((sum, d) => sum + (d.generation_count || 0), 0)}
            </div>
          </div>
        </div>

        {/* Dealers Table */}
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-6">All Dealers</h2>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : dealers.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                No dealers found. They will appear here after first login.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Dealership Name</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Org ID</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Description Length</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Generations</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {dealers.map((dealer) => (
                      <tr key={dealer.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium">
                          {dealer.dealership_name || <span className="text-gray-400">Not set</span>}
                        </td>
                        <td className="px-4 py-3 text-gray-600 text-sm font-mono">{dealer.clerk_org_id}</td>
                        <td className="px-4 py-3 text-gray-600">{dealer.description_length} words</td>
                        <td className="px-4 py-3 text-gray-600">{dealer.generation_count || 0}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            dealer.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {dealer.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600 text-sm">
                          {new Date(dealer.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
