'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import UserNav from '@/components/navigation/UserNav'

interface UsageLog {
  id: string
  clerk_user_id: string
  clerk_org_id: string
  dealer_id: string | null
  input_data: string
  output_text: string
  output_length: number
  tokens_used: number
  created_at: string
  dealer?: {
    dealership_name: string
  }
}

interface DealerUsage {
  dealerName: string
  dealerId: string
  totalGenerations: number
  totalTokens: number
}

export default function AdminLogsPage() {
  const router = useRouter()
  const [logs, setLogs] = useState<UsageLog[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [filterDealerId, setFilterDealerId] = useState<string>('')

  // Metrics
  const [totalTokens, setTotalTokens] = useState(0)
  const [totalGenerations, setTotalGenerations] = useState(0)
  const [adminUsage, setAdminUsage] = useState({ tokens: 0, generations: 0 })
  const [dealerUsages, setDealerUsages] = useState<DealerUsage[]>([])

  useEffect(() => {
    loadLogs()
  }, [])

  const loadLogs = async () => {
    setLoading(true)
    try {
      const url = filterDealerId
        ? `/api/admin/logs?dealerId=${filterDealerId}`
        : '/api/admin/logs'

      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        setLogs(data)
        calculateMetrics(data)
      } else {
        console.error('Failed to load logs')
      }
    } catch (error) {
      console.error('Error loading logs:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateMetrics = (logsData: UsageLog[]) => {
    // Total tokens and generations
    const total = logsData.reduce((sum, log) => sum + log.tokens_used, 0)
    setTotalTokens(total)
    setTotalGenerations(logsData.length)

    // Admin usage (no dealer_id)
    const adminLogs = logsData.filter(log => !log.dealer_id)
    const adminTokens = adminLogs.reduce((sum, log) => sum + log.tokens_used, 0)
    setAdminUsage({ tokens: adminTokens, generations: adminLogs.length })

    // Per-dealer usage
    const dealerMap = new Map<string, DealerUsage>()
    logsData.forEach(log => {
      if (log.dealer_id) {
        const dealerName = log.dealer?.dealership_name || 'Unknown Dealer'
        const existing = dealerMap.get(log.dealer_id) || {
          dealerName,
          dealerId: log.dealer_id,
          totalGenerations: 0,
          totalTokens: 0,
        }
        existing.totalGenerations += 1
        existing.totalTokens += log.tokens_used
        dealerMap.set(log.dealer_id, existing)
      }
    })

    const sorted = Array.from(dealerMap.values()).sort((a, b) => b.totalTokens - a.totalTokens)
    setDealerUsages(sorted)
  }

  const handleDeleteLogs = async () => {
    if (!confirm('Are you sure you want to delete ALL logs? This cannot be undone.')) {
      return
    }

    setDeleting(true)
    try {
      const response = await fetch('/api/admin/logs', { method: 'DELETE' })
      if (response.ok) {
        setLogs([])
        setTotalTokens(0)
        setTotalGenerations(0)
        setAdminUsage({ tokens: 0, generations: 0 })
        setDealerUsages([])
        alert('All logs deleted successfully')
      } else {
        const data = await response.json()
        alert('Failed to delete logs: ' + (data.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error deleting logs:', error)
      alert('Error deleting logs')
    } finally {
      setDeleting(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <UserNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Usage Logs</h1>
          <p className="text-gray-600 mt-2">Monitor AI generation usage and token consumption</p>
        </div>

        {/* Metrics Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Total Tokens */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Tokens Used</div>
            <div className="mt-2 text-3xl font-bold text-gray-900">
              {totalTokens.toLocaleString()}
            </div>
            <div className="mt-1 text-sm text-gray-600">
              Across {totalGenerations} generations
            </div>
          </div>

          {/* Admin Usage */}
          <div className="bg-blue-50 rounded-lg shadow p-6">
            <div className="text-sm font-medium text-blue-700 uppercase tracking-wide">Admin Usage</div>
            <div className="mt-2 text-3xl font-bold text-blue-900">
              {adminUsage.tokens.toLocaleString()}
            </div>
            <div className="mt-1 text-sm text-blue-700">
              {adminUsage.generations} generations (impersonation)
            </div>
          </div>

          {/* Dealer Count */}
          <div className="bg-green-50 rounded-lg shadow p-6">
            <div className="text-sm font-medium text-green-700 uppercase tracking-wide">Active Dealers</div>
            <div className="mt-2 text-3xl font-bold text-green-900">
              {dealerUsages.length}
            </div>
            <div className="mt-1 text-sm text-green-700">
              Dealers with usage
            </div>
          </div>
        </div>

        {/* Top Dealers by Usage */}
        {dealerUsages.length > 0 && (
          <div className="bg-white rounded-lg shadow mb-8">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Dealer Usage Breakdown</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Dealer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Generations
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tokens Used
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Avg Tokens/Gen
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {dealerUsages.map((dealer) => (
                    <tr key={dealer.dealerId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {dealer.dealerName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {dealer.totalGenerations}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {dealer.totalTokens.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {Math.round(dealer.totalTokens / dealer.totalGenerations).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={handleDeleteLogs}
            disabled={deleting || logs.length === 0}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
          >
            {deleting ? 'Deleting...' : 'Delete All Logs'}
          </button>

          <button
            onClick={loadLogs}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {/* Logs Table */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Generations</h2>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="text-gray-700 mt-4">Loading logs...</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              No logs found. Generate some descriptions to see usage data here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Dealer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Input
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Output Length
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tokens
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {formatDate(log.created_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {log.dealer?.dealership_name || (
                          <span className="text-blue-600 font-medium">Admin</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 max-w-md truncate">
                        {log.input_data}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {log.output_length} words
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {log.tokens_used.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
