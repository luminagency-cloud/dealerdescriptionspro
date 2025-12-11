'use client'

import { useState, useEffect } from 'react'
import UserNav from '@/components/navigation/UserNav'

interface Dealer {
  id: string
  clerk_org_id: string
  dealership_name: string
  description_length: number
  status: 'active' | 'inactive'
  created_at: string
  generation_count?: number
  closing_paragraph?: string
}

export default function AdminDealersPage() {
  const [dealers, setDealers] = useState<Dealer[]>([])
  const [loading, setLoading] = useState(true)
  const [impersonating, setImpersonating] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingDealer, setEditingDealer] = useState<Dealer | null>(null)
  const [saving, setSaving] = useState(false)
  const [newDealer, setNewDealer] = useState({
    dealershipName: '',
    userEmail: '',
    userName: '',
  })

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
      } else {
        console.error('Failed to load dealers:', await response.text())
      }
    } catch (error) {
      console.error('Failed to load dealers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleImpersonate = async (dealer: Dealer) => {
    setImpersonating(dealer.id)
    try {
      const response = await fetch('/api/admin/impersonate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dealerId: dealer.id,
          dealershipName: dealer.dealership_name,
        }),
      })

      if (response.ok) {
        // Redirect to user generate page
        window.location.href = '/u/generate'
      } else {
        alert('Failed to start impersonation')
        setImpersonating(null)
      }
    } catch (error) {
      console.error('Failed to impersonate:', error)
      alert('Failed to start impersonation')
      setImpersonating(null)
    }
  }

  const handleAddDealer = async () => {
    if (!newDealer.dealershipName || !newDealer.userEmail) {
      alert('Please fill in dealership name and user email')
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/admin/dealers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDealer),
      })

      if (response.ok) {
        const result = await response.json()
        setShowAddModal(false)
        setNewDealer({ dealershipName: '', userEmail: '', userName: '' })
        loadDealers()
        alert(result.message || 'Dealer created successfully!')
      } else {
        const error = await response.json()
        if (error.suggestions && error.suggestions.length > 0) {
          // Show suggestions for similar names
          const suggestionList = error.suggestions.join('\n• ')
          alert(`${error.error}\n\nExisting dealers:\n• ${suggestionList}\n\n${error.hint}`)
        } else {
          alert(error.error || 'Failed to create dealer')
        }
      }
    } catch (error) {
      console.error('Failed to create dealer:', error)
      alert('Failed to create dealer')
    } finally {
      setSaving(false)
    }
  }

  const handleEditDealer = async () => {
    if (!editingDealer) return

    setSaving(true)
    try {
      const response = await fetch(`/api/admin/dealers/${editingDealer.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dealership_name: editingDealer.dealership_name,
          description_length: editingDealer.description_length,
          closing_paragraph: editingDealer.closing_paragraph,
          status: editingDealer.status,
        }),
      })

      if (response.ok) {
        setShowEditModal(false)
        setEditingDealer(null)
        loadDealers()
        alert('Dealer updated successfully!')
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to update dealer')
      }
    } catch (error) {
      console.error('Failed to update dealer:', error)
      alert('Failed to update dealer')
    } finally {
      setSaving(false)
    }
  }

  const openEditModal = async (dealer: Dealer) => {
    // Fetch full dealer details including closing_paragraph
    const response = await fetch(`/api/admin/dealers`)
    if (response.ok) {
      const allDealers = await response.json()
      const fullDealer = allDealers.find((d: Dealer) => d.id === dealer.id)
      if (fullDealer) {
        setEditingDealer(fullDealer)
        setShowEditModal(true)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserNav />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dealer Management</h1>
            <p className="text-gray-600 mt-2">
              All dealerships on the platform (excluding SynergyMedia admin org)
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
          >
            + Add Dealer
          </button>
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
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {dealers.map((dealer) => (
                      <tr key={dealer.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-900">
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
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => openEditModal(dealer)}
                              className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleImpersonate(dealer)}
                              disabled={impersonating === dealer.id}
                              className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {impersonating === dealer.id ? 'Loading...' : 'View As'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Add Dealer Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Add New Dealer</h2>
              <p className="text-sm text-gray-600 mb-4">
                Creates a Clerk organization, user account, and dealer record.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Dealership Name *
                  </label>
                  <input
                    type="text"
                    value={newDealer.dealershipName}
                    onChange={(e) => setNewDealer({ ...newDealer, dealershipName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-gray-900"
                    placeholder="ABC Motors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    User Email *
                  </label>
                  <input
                    type="email"
                    value={newDealer.userEmail}
                    onChange={(e) => setNewDealer({ ...newDealer, userEmail: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-gray-900"
                    placeholder="owner@abcmotors.com"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Will create account or add existing user to org
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    User Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={newDealer.userName}
                    onChange={(e) => setNewDealer({ ...newDealer, userName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-gray-900"
                    placeholder="John Smith"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleAddDealer}
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {saving ? 'Creating...' : 'Create Dealer'}
                </button>
                <button
                  onClick={() => setShowAddModal(false)}
                  disabled={saving}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Dealer Modal */}
        {showEditModal && editingDealer && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Edit Dealer</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Dealership Name
                  </label>
                  <input
                    type="text"
                    value={editingDealer.dealership_name}
                    onChange={(e) => setEditingDealer({ ...editingDealer, dealership_name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description Length (words)
                  </label>
                  <input
                    type="number"
                    value={editingDealer.description_length}
                    onChange={(e) => setEditingDealer({ ...editingDealer, description_length: parseInt(e.target.value) || 750 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-gray-900"
                    min="100"
                    max="2000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Closing Paragraph
                  </label>
                  <textarea
                    value={editingDealer.closing_paragraph || ''}
                    onChange={(e) => setEditingDealer({ ...editingDealer, closing_paragraph: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-gray-900"
                    placeholder="Custom closing paragraph for descriptions..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={editingDealer.status}
                    onChange={(e) => setEditingDealer({ ...editingDealer, status: e.target.value as 'active' | 'inactive' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-gray-900"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleEditDealer}
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={() => { setShowEditModal(false); setEditingDealer(null); }}
                  disabled={saving}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
