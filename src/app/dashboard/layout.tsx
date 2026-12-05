'use client'

import { Sidebar } from '@/components/ui/sidebar'
import { useEffect, useState } from 'react'

interface GymData {
  name: string
  trialDaysRemaining?: number
  subscriptionStatus?: string
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [gym, setGym] = useState<GymData | null>(null)

  useEffect(() => {
    fetch('/api/gym')
      .then(res => res.json())
      .then(data => setGym(data.gym))
      .catch(() => setGym({ name: 'FitDesk' }))
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar
        gymName={gym?.name || 'FitDesk'}
        trialDaysRemaining={gym?.trialDaysRemaining}
        subscriptionStatus={gym?.subscriptionStatus}
      />
      <main className="lg:ml-64">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-gray-200 bg-white px-6 shadow-sm lg:ml-0">
          <h1 className="text-xl font-semibold text-gray-900">{gym?.name || 'FitDesk'}</h1>
        </header>
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  )
}