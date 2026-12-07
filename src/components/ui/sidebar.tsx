'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Users,
  Calendar,
  CreditCard,
  BarChart3,
  Settings,
  Shield,
  Bell,
  LogOut,
  Dumbbell,
  UserCog,
} from 'lucide-react'

const navigation = [
  { name: 'Overview', href: '/dashboard/overview', icon: LayoutDashboard },
  { name: 'Members', href: '/dashboard/members', icon: Users },
  { name: 'Classes', href: '/dashboard/classes', icon: Dumbbell },
  { name: 'Bookings', href: '/dashboard/bookings', icon: Calendar },
  { name: 'Payments', href: '/dashboard/payments', icon: CreditCard },
  { name: 'Staff', href: '/dashboard/staff', icon: UserCog },
  { name: 'Reports', href: '/dashboard/reports', icon: BarChart3 },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export function Sidebar({ gymName, trialDaysRemaining, subscriptionStatus }: {
  gymName: string
  trialDaysRemaining?: number
  subscriptionStatus?: string
}) {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col h-screen">
      <div className="flex h-16 items-center justify-between px-4 border-b border-gray-200">
        <span className="text-xl font-bold text-indigo-600">FitDesk</span>
      </div>

      <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          const Icon = item.icon
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {item.name}
            </Link>
          )
        })}
      </div>

      {trialDaysRemaining !== undefined && (
        <div className="p-3 border-t border-gray-200">
          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            Trial Status
          </div>
          <div className="p-3 rounded-lg bg-blue-50">
            <p className="text-sm font-medium text-blue-800">
              {trialDaysRemaining > 0
                ? `${trialDaysRemaining} days left in trial`
                : 'Trial expired'}
            </p>
            <p className="text-xs text-blue-600 mt-1">
              Status: {subscriptionStatus || 'TRIAL_ACTIVE'}
            </p>
          </div>
        </div>
      )}

      <div className="p-3 border-t border-gray-200">
        <form action="/api/auth/logout" method="POST">
          <button type="submit" className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors">
            <LogOut className="h-5 w-5" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  )
}