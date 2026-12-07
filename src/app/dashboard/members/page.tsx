'use client'

import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table'
import { formatDate, cn } from '@/lib/utils'
import { Plus, Search, Filter, MoreHorizontal, Edit, Trash2, UserPlus, Loader2, X, Calendar } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const memberSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone must be at least 10 digits'),
  membershipType: z.enum(['Monthly', 'Quarterly', 'Annual']),
  membershipStartDate: z.string().min(1, 'Start date is required'),
  membershipExpiryDate: z.string().min(1, 'Expiry date is required'),
  membershipStatus: z.enum(['ACTIVE', 'EXPIRED', 'PAUSED', 'CANCELLED']),
  notes: z.string().optional(),
})

type MemberForm = z.infer<typeof memberSchema>

interface Member {
  id: string
  name: string
  email: string
  phone: string
  membershipType: string
  membershipStartDate?: Date | string | null
  membershipExpiryDate: string | Date
  membershipStatus: string
  paymentStatus?: string
  notes?: string | null
}

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [filtered, setFiltered] = useState<Member[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<MemberForm>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      membershipType: 'Monthly' as const,
      membershipStatus: 'ACTIVE' as const,
      membershipStartDate: new Date().toISOString().split('T')[0],
      membershipExpiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    },
  })

  const fetchMembers = async () => {
    const res = await fetch('/api/members')
    const data = await res.json()
    const list = data.members || data
    setMembers(list)
    setFiltered(list)
    setLoading(false)
  }

  useEffect(() => {
    fetchMembers()
  }, [])

  useEffect(() => {
    const filteredMembers = members.filter(member => {
      const matchesSearch = !search ||
        member.name.toLowerCase().includes(search.toLowerCase()) ||
        member.email.toLowerCase().includes(search.toLowerCase()) ||
        member.phone.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = !statusFilter || statusFilter === 'ALL' || member.membershipStatus === statusFilter;
      const matchesType = !typeFilter || typeFilter === 'ALL' || member.membershipType === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });

    setFiltered(filteredMembers);
  }, [search, statusFilter, typeFilter])

  const onSubmit = async (data: MemberForm) => {
    setSubmitting(true)
    try {
      const url = editingId ? `/api/members/${editingId}` : '/api/members'
      const method = editingId ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.ok) {
        setIsDialogOpen(false)
        reset()
        setEditingId(null)
        await fetchMembers()
      } else {
        const err = await res.json()
        alert(err.error || 'Failed to save member')
      }
    } catch {
      alert('Network error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (member: Member) => {
    setEditingId(member.id)
    setValue('name', member.name)
    setValue('email', member.email)
    setValue('phone', member.phone)
    setValue('membershipType', member.membershipType as any)
    setValue('membershipStartDate', member.membershipStartDate
      ? new Date(member.membershipStartDate).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0])
    setValue('membershipExpiryDate', member.membershipExpiryDate
      ? new Date(member.membershipExpiryDate).toISOString().split('T')[0]
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
    setValue('membershipStatus', member.membershipStatus as any)
    setValue('notes', member.notes || '')
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this member?')) return
    try {
      const res = await fetch(`/api/members/${id}`, { method: 'DELETE' })
      if (res.ok) {
        await fetchMembers()
      } else {
        alert('Failed to delete member')
      }
    } catch {
      alert('Network error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Members</h1>
          <p className="text-gray-500">{members.length} total members</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Input
              placeholder="Search members..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-48"
            />
            <Select
              value={statusFilter}
              onValueChange={setStatusFilter}
            >
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="EXPIRED">Expired</SelectItem>
                <SelectItem value="PAUSED">Paused</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={typeFilter}
              onValueChange={setTypeFilter}
            >
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Types</SelectItem>
                <SelectItem value="Monthly">Monthly</SelectItem>
                <SelectItem value="Quarterly">Quarterly</SelectItem>
                <SelectItem value="Annual">Annual</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <Button
            className="gap-2"
            onClick={() => { setEditingId(null); reset(); setIsDialogOpen(true); }}
          >
            <UserPlus className="h-4 w-4" />
            {editingId ? 'Edit Member' : 'Add Member'}
          </Button>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingId ? 'Edit Member' : 'Add New Member'}</DialogTitle>
                <DialogDescription>
                  {editingId ? 'Update the member details below.' : 'Fill in the member details to add a new member.'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" {...register('name')} disabled={submitting} />
                    {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" {...register('email')} disabled={submitting} />
                    {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
                  </div>
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" type="tel" placeholder="+91 98765 43210" {...register('phone')} disabled={submitting} />
                  {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="membershipType">Membership Type</Label>
                    <Select defaultValue={editingId ? '' : 'Monthly'} onValueChange={(val) => setValue('membershipType', val as any)} disabled={submitting}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                        <SelectItem value="Quarterly">Quarterly</SelectItem>
                        <SelectItem value="Annual">Annual</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="membershipStatus">Status</Label>
                    <Select defaultValue={editingId ? '' : 'ACTIVE'} onValueChange={(val) => setValue('membershipStatus', val as any)} disabled={submitting}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="EXPIRED">Expired</SelectItem>
                        <SelectItem value="PAUSED">Paused</SelectItem>
                        <SelectItem value="CANCELLED">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="membershipStartDate">Start Date</Label>
                    <Input id="membershipStartDate" type="date" {...register('membershipStartDate')} disabled={submitting} />
                  </div>
                  <div>
                    <Label htmlFor="membershipExpiryDate">Expiry Date</Label>
                    <Input id="membershipExpiryDate" type="date" {...register('membershipExpiryDate')} disabled={submitting} />
                  </div>
                </div>
                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Input id="notes" {...register('notes')} placeholder="Any additional notes" disabled={submitting} />
                </div>
                <DialogFooter className="border-t pt-4">
                  <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); setEditingId(null); reset(); }}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting} className="gap-2">
                    {submitting ? 'Saving...' : (editingId ? 'Save Changes' : 'Add Member')}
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
                  <TH className="w-12">Avatar</TH>
                  <TH>Member</TH>
                  <TH className="hidden md:table-cell">Contact</TH>
                  <TH className="hidden lg:table-cell">Membership</TH>
                  <TH className="hidden xl:table-cell">Expiry</TH>
                  <TH>Status</TH>
                  <TH className="w-32">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {filtered.map((member) => (
                  <TR key={member.id}>
                    <TD className="w-12">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-medium">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                    </TD>
                    <TD className="font-medium">{member.name}</TD>
                    <TD className="hidden md:table-cell text-sm text-gray-500">
                      <div>{member.email}</div>
                      <div>{member.phone}</div>
                    </TD>
                    <TD className="hidden lg:table-cell text-sm text-gray-500">
                      {member.membershipType}
                    </TD>
                    <TD className="hidden xl:table-cell text-sm text-gray-500">
                      {formatDate(member.membershipExpiryDate)}
                    </TD>
                    <TD>
                      <Badge status={member.membershipStatus}>
                        {member.membershipStatus}
                      </Badge>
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
          {members.length === 0 && (
            <div className="py-12 text-center">
              <UserPlus className="h-12 w-12 mx-auto text-gray-300" />
              <p className="mt-4 text-gray-500">No members yet</p>
              <Button className="mt-4 gap-2" variant="outline">
                <UserPlus className="h-4 w-4" />
                Add your first member
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
