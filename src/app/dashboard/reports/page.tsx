'use client'

import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { formatCurrency, cn } from '@/lib/utils'
import { BarChart3, TrendingUp, Users, CreditCard, Calendar, Loader2 } from 'lucide-react'

interface ReportData {
  totalMembers: number
  activeMembers: number
  revenueThisMonth: number
  revenueLastMonth: number
  bookingsThisWeek: number
  classUtilization: number
  totalCapacity: number
  totalBooked: number
  revenueGrowth: number
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportData>({
    totalMembers: 0,
    activeMembers: 0,
    revenueThisMonth: 0,
    revenueLastMonth: 0,
    bookingsThisWeek: 0,
    classUtilization: 0,
    totalCapacity: 0,
    totalBooked: 0,
    revenueGrowth: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then(res => res.json())
      .then(result => {
        setData({
          totalMembers: result.membersCount || 0,
          activeMembers: result.membersCount || 0,
          revenueThisMonth: result.revenue || 0,
          revenueLastMonth: 0,
          bookingsThisWeek: result.bookingsToday || 0,
          classUtilization: 0,
          totalCapacity: 0,
          totalBooked: 0,
          revenueGrowth: 0,
        })
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Members</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{data.totalMembers}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <Users className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-gray-500">Active Members</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{data.activeMembers}</p>
            </div>
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <TrendingUp className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-gray-500">Revenue This Month</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(data.revenueThisMonth)}</p>
            </div>
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <CreditCard className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-gray-500">Bookings This Week</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{data.bookingsThisWeek}</p>
            </div>
            <div className="p-3 rounded-full bg-orange-100 text-orange-600">
              <Calendar className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className={cn('text-3xl font-bold', data.revenueGrowth >= 0 ? 'text-green-600' : 'text-red-600')}>
                {data.revenueGrowth >= 0 ? '+' : ''}{data.revenueGrowth}%
              </span>
              <span className="text-sm text-gray-500">vs last month</span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              {data.revenueGrowth >= 0 ? 'Revenue increased' : 'Revenue decreased'} compared to previous month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Class Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-gray-900">{data.classUtilization}%</span>
              <span className="text-sm text-gray-500">average fill rate</span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              {data.totalBooked} of {data.totalCapacity} spots filled
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Member Growth Trend</CardTitle>
</CardHeader>
        <CardContent>
          <div className="h-64 flex items-end justify-around gap-2">
            {['Week 1', 'Week 2', 'Week 3', 'Week 4'].map((week, i) => (
              <div key={week} className="flex flex-col items-center flex-1">
                <div
                  className="w-full bg-indigo-600 rounded-t transition-all hover:bg-indigo-700"
                  style={{ height: `${20 + i * 15}%` }}
                />
                <span className="mt-2 text-xs text-gray-500">{week}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-gray-500 text-center">
            Placeholder chart - integrate with Chart.js or Recharts for real data
          </p>
        </CardContent>
      </Card>
    </div>
  )
}