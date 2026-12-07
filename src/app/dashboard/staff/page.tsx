'use client'

import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table'
import { formatDate, cn } from '@/lib/utils'
import { Plus, Search, UserCog, MoreHorizontal, Edit, Trash2, Shield, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const roleColors: Record<string, string> = {
  GYM_OWNER: 'bg-purple-100 text-purple-800',
  GYM_MANAGER: 'bg-blue-100 text-blue-800',
  TRAINER: 'bg-green-100 text-green-800',
  RECEPTIONIST: 'bg-gray-100 text-gray-800',
}

const roles = ['GYM_OWNER', 'GYM_MANAGER', 'TRAINER', 'RECEPTIONIST']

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
  const [filtered, setFiltered] = useState<StaffMember[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'RECEPTIONIST' })

  const fetchStaff = async () => {
    try {
      const res = await fetch('/api/staff')
      const data = await res.json()
      const list = data.staff || data
      setStaff(list)
      setFiltered(list)
      setLoading(false)
    } catch {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStaff()
  }, [])

  useEffect(() => {
    if (search) {
      setFiltered(staff.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        s.phone.toLowerCase().includes(search.toLowerCase())
      ))
    } else {
      setFiltered(staff)
    }
  }, [search, staff])

  const openAdd = () => {
    setEditingId(null)
    setForm({ name: '', email: '', phone: '', role: 'RECEPTIONIST' })
    setIsDialogOpen(true)
  }

  const handleEdit = (member: StaffMember) => {
    setEditingId(member.id)
    setForm({ name: member.name, email: member.email, phone: member.phone, role: member.role })
    setIsDialogOpen(true)
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const url = editingId ? `/api/staff/${editingId}` : '/api/staff'
      const method = editingId ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        setIsDialogOpen(false)
        setEditingId(null)
        await fetchStaff()
      } else {
        const err = await res.json()
        alert(err.error || 'Failed to save staff')
      }
    } catch {
      alert('Network error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this staff member?')) return
    try {
      const res = await fetch(`/api/staff/${id}`, { method: 'DELETE' })
      if (res.ok) {
        await fetchStaff()
      } else {
        alert('Failed to delete staff')
      }
    } catch {
      alert('Network error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff</h1>
          <p className="text-gray-500">{staff.length} staff members</p>
        </div>
        <div className="flex items-center gap-3">
          <Input
            placeholder="Search staff..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <Button className="gap-2" onClick={openAdd}>
              <Plus className="h-4 w-4" />
              {editingId ? 'Edit Staff' : 'Add Staff'}
            </Button>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingId ? 'Edit Staff' : 'Add New Staff'}</DialogTitle>
                <DialogDescription>
                  {editingId ? 'Update the staff details below.' : 'Fill in the staff details to add a new member.'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={onSubmit} className="space-y-4 p-4">
                <div>
                  <Label htmlFor="staff-name">Name</Label>
                  <Input
                    id="staff-name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    disabled={submitting}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="staff-email">Email</Label>
                  <Input
                    id="staff-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    disabled={submitting}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="staff-phone">Phone</Label>
                  <Input
                    id="staff-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    disabled={submitting}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="staff-role">Role</Label>
                  <Select value={form.role} onValueChange={(val) => setForm({ ...form, role: val })} disabled={submitting}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r.replace('_', ' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter className="border-t pt-4">
                  <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); setEditingId(null); setForm({ name: '', email: '', phone: '', role: 'RECEPTIONIST' }); }}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting} className="gap-2">
                    {submitting ? 'Saving...' : (editingId ? 'Save Changes' : 'Add Staff')}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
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
                {filtered.map((member) => (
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
                        <button className="p-1.5 rounded hover:bg-gray-100" title="Edit" onClick={() => handleEdit(member)}>
                          <Edit className="h-4 w-4 text-gray-500" />
                        </button>
                        <button className="p-1.5 rounded hover:bg-red-50 text-red-600" title="Delete" onClick={() => handleDelete(member.id)}>
                          <Trash2 className="h-4 w-4" />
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
              <Button className="mt-4 gap-2" onClick={openAdd}>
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
