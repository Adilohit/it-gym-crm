'use client'

import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table'
import { formatDate, cn } from '@/lib/utils'
import { Plus, Search, UserCog, MoreHorizontal, Edit, Trash2, Shield, Loader2 } from 'lucide-react'

const roleColors: Record<string, string> = {
  GYM_OWNER: 'bg-purple-100 text-purple-800',
  GYM_MANAGER: 'bg-blue-100 text-blue-800',
  TRAINER: 'bg-green-100 text-green-800',
  RECEPTIONIST: 'bg-gray-100 text-gray-800',
}

interface StaffMember {
  id: string
  name: string
  email: string
  phone: string
  role: string
  workingHours: string | null
  createdAt: string | Date
}

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/staff')
      .then(res => res.json())
      .then(data => {
        setStaff(data.staff || data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff</h1>
          <p className="text-gray-500">{staff.length} staff members</p>
        </div>
        <div className="flex items-center gap-3">
          <Input placeholder="Search staff..." className="w-64" />
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Staff
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <THead>
                <TR>
                  <TH>Name</TH>
                  <TH>Role</TH>
                  <TH className="hidden md:table-cell">Contact</TH>
                  <TH className="hidden lg:table-cell">Working Hours</TH>
                  <TH className="w-32">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {staff.map((member) => (
                  <TR key={member.id}>
                    <TD className="font-medium">{member.name}</TD>
                    <TD>
                      <Badge status={member.role} className={cn(roleColors[member.role] || 'bg-gray-100 text-gray-800')}>
                        {member.role.replace('_', ' ')}
                      </Badge>
                    </TD>
                    <TD className="hidden md:table-cell text-sm text-gray-500">
                      <div>{member.email}</div>
                      <div>{member.phone}</div>
                    </TD>
                    <TD className="hidden lg:table-cell text-sm text-gray-500">
                      {member.workingHours || 'Not set'}
                    </TD>
                    <TD>
                      <div className="flex items-center gap-2">
                        <button className="p-1.5 rounded hover:bg-gray-100" title="Edit">
                          <Edit className="h-4 w-4 text-gray-500" />
                        </button>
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
          {staff.length === 0 && (
            <div className="py-12 text-center">
              <UserCog className="h-12 w-12 mx-auto text-gray-300" />
              <p className="mt-4 text-gray-500">No staff members yet</p>
              <Button className="mt-4 gap-2">
                <Plus className="h-4 w-4" />
                Add your first staff member
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}