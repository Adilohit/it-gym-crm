'use client'

import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'
import {
  Users,
  Dumbbell,
  CreditCard,
  Calendar,
} from 'lucide-react'

interface DashboardStats {
  membersCount: number
  classesCount: number
  revenue: number
  bookingsToday: number
  expiringMembers: any[]
  upcomingClasses: any[]
  recentPayments: any[]
  gym: any
}

const statCards = [
  { name: 'Active Members', icon: Users, color: 'text-blue-600 bg-blue-100' },
  { name: 'Classes This Week', icon: Dumbbell, color: 'text-green-600 bg-green-100' },
  { name: 'Revenue (Month)', icon: CreditCard, color: 'text-purple-600 bg-purple-100' },
  { name: 'Bookings Today', icon: Calendar, color: 'text-orange-600 bg-orange-100' },
]

export default function OverviewPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="space-y-6">Loading...</div>
  }

  if (!stats) {
    return <div className="space-y-6">Error loading dashboard</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <Badge status={stats.gym?.subscriptionStatus || 'TRIAL_ACTIVE'}>
          {stats.gym?.subscriptionStatus || 'Trial Active'}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.name}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {stat.name === 'Active Members' && stats.membersCount}
                  {stat.name === 'Classes This Week' && stats.classesCount}
                  {stat.name === 'Revenue (Month)' && formatCurrency(stats.revenue)}
                  {stat.name === 'Bookings Today' && stats.bookingsToday}
                </p>
              </div>
              <div className={`p-3 rounded-full ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Expiring Memberships</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.expiringMembers.length === 0 ? (
              <p className="text-gray-500 text-sm">No memberships expiring this week</p>
            ) : (
              <ul className="space-y-3">
                {stats.expiringMembers.map((m: any) => (
                  <li key={m.id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-medium">{m.name}</p>
                      <p className="text-sm text-gray-500">{m.email}</p>
                    </div>
                    <Badge status={m.membershipStatus}>
                      Expires {new Date(m.membershipExpiryDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Upcoming Classes</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.upcomingClasses.length === 0 ? (
              <p className="text-gray-500 text-sm">No upcoming classes</p>
            ) : (
              <ul className="space-y-3">
                {stats.upcomingClasses.map((c: any) => (
                  <li key={c.id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(c.startTime).toLocaleString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <span className="text-sm text-gray-500">{c.capacity} spots</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Payments</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.recentPayments.length === 0 ? (
            <p className="text-gray-500 text-sm">No recent payments</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm font-medium text-gray-500 border-b">
                  <th className="pb-3">Member</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Method</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentPayments.map((p: any) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-3">
                      <p className="font-medium">{p.gymMember?.name || p.gymMemberId}</p>
                    </td>
                    <td className="py-3">{formatCurrency(p.amount)}</td>
                    <td className="py-3 text-sm text-gray-500">{p.paymentMethod}</td>
                    <td className="py-3"><Badge status={p.status}>{p.status}</Badge></td>
                    <td className="py-3 text-sm text-gray-500">
                      {new Date(p.transactionDate).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}