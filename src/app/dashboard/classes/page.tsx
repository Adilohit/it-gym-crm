'use client'

import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table'
import { formatDateTime } from '@/lib/utils'
import { Plus, Search, Calendar, Edit, Trash2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from '@/components/ui/select'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const classSchema = z.object({
  name: z.string().min(2, 'Class name must be at least 2 characters'),
  description: z.string().optional().nullable(),
  startTime: z.string().refine((val) => !isNaN(new Date(val).getTime()), {
    message: 'Invalid start date/time',
  }),
  endTime: z.string().refine((val) => !isNaN(new Date(val).getTime()), {
    message: 'Invalid end date/time',
  }),
  capacity: z.string().min(1, 'Capacity is required').refine((val) => Number.isFinite(Number(val)) && Number(val) > 0, {
    message: 'Capacity must be a positive number',
  }),
  trainerId: z.string().optional().nullable(),
})

type ClassForm = z.infer<typeof classSchema>

interface StaffMember {
  id: string
  name: string
  role: string
}

interface Class {
  id: string
  name: string
  description?: string
  startTime: Date | string
  endTime: Date | string
  capacity: number
  trainerId?: string | null
  trainer?: StaffMember | null
  createdAt?: Date | string
}

export default function ClassesPage() {
  const [classes, setClasses] = useState<Class[]>([])
  const [filtered, setFiltered] = useState<Class[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingTrainerId, setEditingTrainerId] = useState<string | null>(null)
  const [staff, setStaff] = useState<StaffMember[]>([])

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ClassForm>({
    resolver: zodResolver(classSchema),
    defaultValues: {
      capacity: '1',
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      trainerId: '',
    },
  })

  const fetchClasses = async () => {
    const res = await fetch('/api/classes')
    const data = await res.json()
    const list = data.classes || data
    setClasses(list)
    setFiltered(list)
    setLoading(false)
  }

  const fetchStaff = async () => {
    try {
      const res = await fetch('/api/staff')
      const data = await res.json()
      setStaff(data.staff || data)
    } catch {
      setStaff([])
    }
  }

  useEffect(() => {
    fetchClasses()
    fetchStaff()
  }, [])

  const onSubmit = async (data: ClassForm) => {
    setSubmitting(true)
    try {
      const url = editingId ? `/api/classes/${editingId}` : '/api/classes'
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          trainerId: editingTrainerId || undefined,
        }),
      })
      if (res.ok) {
        setIsDialogOpen(false)
        reset()
        setEditingId(null)
        setEditingTrainerId(null)
        await fetchClasses()
      } else {
        const err = await res.json()
        alert(err.error || 'Failed to save class')
      }
    } catch {
      alert('Network error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (cls: Class) => {
    setEditingId(cls.id)
    setEditingTrainerId(cls.trainerId || null)
    setValue('name', cls.name)
    setValue('description', cls.description || '')
    setValue('startTime', typeof cls.startTime === 'string' ? cls.startTime : new Date(cls.startTime).toISOString())
    setValue('endTime', typeof cls.endTime === 'string' ? cls.endTime : new Date(cls.endTime).toISOString())
    setValue('capacity', cls.capacity.toString())
    setValue('trainerId', cls.trainerId || '')
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this class?')) return
    try {
      const res = await fetch(`/api/classes/${id}`, { method: 'DELETE' })
      if (res.ok) {
        await fetchClasses()
      } else {
        alert('Failed to delete class')
      }
    } catch {
      alert('Network error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Classes</h1>
          <p className="text-gray-500">{classes.length} total classes</p>
        </div>
        <div className="flex items-center gap-3">
          <Input
            placeholder="Search classes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <Button
              className="gap-2"
              onClick={() => { setEditingId(null); setEditingTrainerId(null); reset(); setIsDialogOpen(true); }}
            >
              <Plus className="h-4 w-4" />
              {editingId ? 'Edit Class' : 'Add Class'}
            </Button>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingId ? 'Edit Class' : 'Add New Class'}</DialogTitle>
                <DialogDescription>
                  {editingId ? 'Update the class details below.' : 'Fill in the class details to add a new class.'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-4">
                <div>
                  <Label htmlFor="name">Class Name</Label>
                  <Input id="name" {...register('name')} disabled={submitting} />
                  {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input id="description" {...register('description')} placeholder="Optional description" disabled={submitting} />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="startTime">Start Date & Time</Label>
                    <Input id="startTime" type="datetime-local" {...register('startTime')} disabled={submitting} />
                    {errors.startTime && <p className="mt-1 text-sm text-red-600">{errors.startTime.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="endTime">End Date & Time</Label>
                    <Input id="endTime" type="datetime-local" {...register('endTime')} disabled={submitting} />
                    {errors.endTime && <p className="mt-1 text-sm text-red-600">{errors.endTime.message}</p>}
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="capacity">Capacity</Label>
                    <Input id="capacity" type="number" {...register('capacity')} disabled={submitting} />
                    {errors.capacity && <p className="mt-1 text-sm text-red-600">{errors.capacity.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="trainerId">Trainer</Label>
                    <Select
                      value={editingTrainerId || ''}
                      onValueChange={(val) => setEditingTrainerId(val || null)}
                      disabled={submitting}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select trainer" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Guest Trainer</SelectItem>
                        <SelectSeparator />
                        {staff.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name} ({s.role.replace('_', ' ')})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter className="border-t pt-4">
                  <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); setEditingId(null); setEditingTrainerId(null); reset(); }}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting} className="gap-2">
                    {submitting ? 'Saving...' : (editingId ? 'Save Changes' : 'Add Class')}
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
                  <TH>Class Name</TH>
                  <TH>Trainer</TH>
                  <TH className="hidden md:table-cell">Schedule</TH>
                  <TH className="hidden lg:table-cell">Capacity</TH>
                  <TH>Booked</TH>
                  <TH className="w-32">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {filtered.map((cls) => (
                  <TR key={cls.id}>
                    <td className="font-medium text-gray-900 pl-4">{cls.name}</td>
                    <td className="text-sm text-gray-500">
                      {cls.trainer ? `${cls.trainer.name} (${cls.trainer.role.replace('_', ' ')})` : 'Unassigned'}
                    </td>
                    <td className="hidden md:table-cell text-sm text-gray-500">
                      <div>{formatDateTime(cls.startTime)}</div>
                      <div>to {new Date(cls.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </td>
                    <td className="hidden lg:table-cell text-sm text-gray-500">
                      {cls.capacity} spots
                    </td>
                    <td className="text-sm">
                      <span className="font-medium text-gray-900">0</span>
                      / {cls.capacity}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button className="p-1.5 rounded hover:bg-gray-100" title="Edit" onClick={() => handleEdit(cls)}>
                          <Edit className="h-4 w-4 text-gray-500" />
                        </button>
                        <button className="p-1.5 rounded hover:bg-red-100 text-red-600" title="Delete" onClick={() => handleDelete(cls.id)}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </TR>
                ))}
              </TBody>
            </Table>
          </div>
          {classes.length === 0 && (
            <div className="py-12 text-center">
              <Calendar className="h-12 w-12 mx-auto text-gray-300" />
              <p className="mt-4 text-gray-500">No classes scheduled</p>
              <Button className="mt-4 gap-2">
                <Plus className="h-4 w-4" />
                Create your first class
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}