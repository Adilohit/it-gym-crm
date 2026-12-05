'use client'

import { useEffect, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { Plus, Search, Calendar, MoreHorizontal, Edit, Trash2, Loader2 } from 'lucide-react'
import { formatDateTime } from '@/lib/utils'
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table'

interface Class {
  id: string
  name: string
  description?: string
  startTime: Date | string
  endTime: Date | string
  capacity: number
  createdAt?: Date | string
}

export default function ClassesPage() {
  const [classes, setClasses] = useState<Class[]>([])
  const [filtered, setFiltered] = useState<Class[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/classes')
      .then(res => res.json())
      .then(data => {
        setClasses(data.classes || data)
        setFiltered(data.classes || data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const handleSearch = (value: string) => {
    setSearch(value)
    const filteredClasses = classes.filter(cls =>
      cls.name.toLowerCase().includes(value.toLowerCase())
    )
    setFiltered(filteredClasses)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Classes</h1>
          <p className="text-gray-500">{classes.length} total classes</p>
        </div>
        <div className="flex items-center gap-3">
          <Input placeholder="Search classes..." className="w-64" onChange={(e) => handleSearch(e.target.value)} />
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Create Class
          </Button>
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
                    <TD className="font-medium">{cls.name}</TD>
                    <TD className="text-sm text-gray-500">Unassigned</TD>
                    <TD className="hidden md:table-cell text-sm text-gray-500">
                      <div>{formatDateTime(cls.startTime)}</div>
                      <div>to {new Date(cls.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </TD>
                    <TD className="hidden lg:table-cell text-sm text-gray-500">
                      {cls.capacity} spots
                    </TD>
                    <TD className="text-sm">
                      <span className="font-medium text-gray-900">0</span>
                      / {cls.capacity}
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