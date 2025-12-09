'use client'

import UserNav from '@/components/navigation/UserNav'

export default function AdminSettingsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <UserNav />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Settings</h1>
          <p className="text-gray-600 mt-2">
            Platform-wide configuration and settings
          </p>
        </div>

        <div className="bg-white rounded-lg shadow border border-gray-200 p-8">
          <p className="text-gray-600">Admin settings will be available here.</p>
        </div>
      </main>
    </div>
  )
}
