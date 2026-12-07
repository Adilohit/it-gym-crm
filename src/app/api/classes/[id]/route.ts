import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionTokenFromRequest, verifyToken } from '@/lib/auth'
import { z } from 'zod'

const updateClassSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional().nullable(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  capacity: z.coerce.number().int().positive().optional(),
  trainerId: z.string().optional().nullable(),
})

async function getGymIdFromRequest(request: NextRequest): Promise<string | null> {
  const token = getSessionTokenFromRequest(request)
  if (!token) return null
  const payload = verifyToken(token)
  if (!payload || payload.type !== 'access') return null
  return payload.gymId || null
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const gymId = await getGymIdFromRequest(request)
    if (!gymId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const cls = await prisma.class.findFirst({
      where: { id, gymId },
      include: { bookings: true, trainer: true },
    })

    if (!cls) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    return NextResponse.json({ class: cls })
  } catch (error) {
    console.error('Get class error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const gymId = await getGymIdFromRequest(request)
    if (!gymId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const body = await request.json()
    const parsed = updateClassSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 })
    }

    const cls = await prisma.class.findFirst({ where: { id, gymId } })
    if (!cls) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    const updateData: any = { ...parsed.data }
    if (parsed.data.startTime) {
      updateData.startTime = new Date(parsed.data.startTime)
    }
    if (parsed.data.endTime) {
      updateData.endTime = new Date(parsed.data.endTime)
    }

    if (parsed.data.trainerId !== undefined) {
      updateData.trainerId = parsed.data.trainerId === '' || parsed.data.trainerId === null ? null : parsed.data.trainerId
    }

    const updated = await prisma.class.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({ class: updated })
  } catch (error) {
    console.error('Update class error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const gymId = await getGymIdFromRequest(request)
    if (!gymId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const cls = await prisma.class.findFirst({ where: { id, gymId } })
    if (!cls) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    await prisma.class.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete class error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
