'use client'

import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Plus, Search, CreditCard, MoreHorizontal, Filter, Loader2 } from 'lucide-react'

interface Payment {
  id: string
  gymMember?: { name: string }
  amount: number
  paymentMethod: string
  status: string
  transactionDate: string | Date
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [filtered, setFiltered] = useState<Payment[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/payments')
      .then(res => res.json())
      .then(data => {
        setPayments(data.payments || data)
        setFiltered(data.payments || data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const handleSearch = (value: string) => {
    setSearch(value)
    const filteredPayments = payments.filter(p =>
      p.gymMember?.name.toLowerCase().includes(value.toLowerCase())
    )
    setFiltered(filteredPayments)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          <p className="text-gray-500">{payments.length} total transactions</p>
        </div>
        <div className="flex items-center gap-3">
          <Input placeholder="Search payments..." className="w-64" onChange={(e) => handleSearch(e.target.value)} />
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <THead>
                <TR>
                  <TH>Member</TH>
                  <TH>Amount</TH>
                  <TH>Method</TH>
                  <TH>Status</TH>
                  <TH className="hidden md:table-cell">Date</TH>
                  <TH className="w-32">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {filtered.map((payment) => (
                  <TR key={payment.id}>
                    <TD className="font-medium">{payment.gymMember?.name}</TD>
                    <TD className="font-medium">{formatCurrency(payment.amount)}</TD>
                    <TD className="text-sm text-gray-500">{payment.paymentMethod}</TD>
                    <TD>
                      <Badge status={payment.status}>{payment.status}</Badge>
                    </TD>
                    <TD className="hidden md:table-cell text-sm text-gray-500">
                      {formatDate(payment.transactionDate)}
                    </TD>
                    <TD>
                      <div className="flex items-center gap-2">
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
          {payments.length === 0 && (
            <div className="py-12 text-center">
              <CreditCard className="h-12 w-12 mx-auto text-gray-300" />
              <p className="mt-4 text-gray-500">No payments recorded</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}