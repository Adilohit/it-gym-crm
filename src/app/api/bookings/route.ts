import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionTokenFromRequest, verifyToken } from '@/lib/auth'
import { z } from 'zod'

const bookingSchema = z.object({
  classId: z.string(),
  gymMemberId: z.string(),
  status: z.enum(['CONFIRMED', 'CANCELLED', 'WAITLISTED']).default('CONFIRMED'),
})

async function getGymIdFromRequest(request: NextRequest): Promise<string | null> {
  const token = getSessionTokenFromRequest(request)
  if (!token) return null
  const payload = verifyToken(token)
  if (!payload || payload.type !== 'access') return null
  return payload.gymId || null
}

export async function GET(request: NextRequest) {
  try {
    const gymId = await getGymIdFromRequest(request)
    if (!gymId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const bookings = await prisma.booking.findMany({
      where: { gymId },
      orderBy: { createdAt: 'desc' },
      include: { class: true, gymMember: true },
    })

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error('Get bookings error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const gymId = await getGymIdFromRequest(request)
    if (!gymId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const parsed = bookingSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 })
    }

    const cls = await prisma.class.findFirst({
      where: { id: parsed.data.classId, gymId },
    })
    if (!cls) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    const existingBookings = await prisma.booking.count({
      where: { classId: parsed.data.classId, status: 'CONFIRMED' },
    })

    if (existingBookings >= cls.capacity) {
      return NextResponse.json({ error: 'Class is at capacity' }, { status: 400 })
    }

    const member = await prisma.gymMember.findFirst({
      where: { id: parsed.data.gymMemberId, gymId },
    })
    if (!member) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 })
    }

    const booking = await prisma.booking.create({
      data: {
        ...parsed.data,
        gymId,
      },
    })

    return NextResponse.json({ booking }, { status: 201 })
  } catch (error) {
    console.error('Create booking error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}