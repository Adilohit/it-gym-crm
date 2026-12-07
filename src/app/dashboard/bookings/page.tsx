'use client'

import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table'
import { formatDate, formatDateTime } from '@/lib/utils'
import { Plus, Search, Calendar, MoreHorizontal, Edit, Trash2, XCircle, Loader2 } from 'lucide-react'

interface Booking {
  id: string
  gymMember?: { name: string }
  class?: { name: string; startTime: string | Date }
  status: string
  createdAt: string | Date
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [filtered, setFiltered] = useState<Booking[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/bookings')
      .then(res => res.json())
      .then(data => {
        setBookings(data.bookings || data)
        setFiltered(data.bookings || data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const handleSearch = (value: string) => {
    setSearch(value)
    const filteredBookings = bookings.filter(b =>
      b.gymMember?.name.toLowerCase().includes(value.toLowerCase())
    )
    setFiltered(filteredBookings)
  }

  const handleCancel = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CANCELLED' }),
      })
      if (res.ok) {
        const data = await res.json()
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'CANCELLED' } : b))
        setFiltered(prev => prev.map(b => b.id === id ? { ...b, status: 'CANCELLED' } : b))
      } else {
        alert('Failed to cancel booking')
      }
    } catch {
      alert('Network error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
          <p className="text-gray-500">{bookings.length} total bookings</p>
        </div>
        <div className="flex items-center gap-3">
          <Input placeholder="Search bookings..." className="w-64" onChange={(e) => handleSearch(e.target.value)} />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <THead>
                <TR>
                  <TH>Member</TH>
                  <TH>Class</TH>
                  <TH className="hidden md:table-cell">Class Time</TH>
                  <TH>Status</TH>
                  <TH className="hidden lg:table-cell">Booked On</TH>
                  <TH className="w-32">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {filtered.map((booking) => (
                  <TR key={booking.id}>
                    <TD className="font-medium">{booking.gymMember?.name}</TD>
                    <TD className="text-sm text-gray-700">{booking.class?.name}</TD>
                    <TD className="hidden md:table-cell text-sm text-gray-500">
                      {booking.class?.startTime ? formatDateTime(booking.class.startTime) : '—'}
                    </TD>
                    <TD>
                      <Badge status={booking.status}>{booking.status}</Badge>
                    </TD>
                    <TD className="hidden lg:table-cell text-sm text-gray-500">
                      {formatDate(booking.createdAt)}
                    </TD>
                    <TD>
                      <div className="flex items-center gap-2">
                        {booking.status === 'CONFIRMED' && (
                          <button className="p-1.5 rounded hover:bg-red-50 text-red-600" title="Cancel" onClick={() => handleCancel(booking.id)}>
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                        <button className="p-1.5 rounded hover:bg-gray-100" title="More">
                          <MoreHorizontal className="h-4 w-4 text-gray-500" />
                        </button>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </div>
          {bookings.length === 0 && (
            <div className="py-12 text-center">
              <Calendar className="h-12 w-12 mx-auto text-gray-300" />
              <p className="mt-4 text-gray-500">No bookings yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}