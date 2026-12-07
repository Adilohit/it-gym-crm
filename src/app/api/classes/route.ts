import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionTokenFromRequest, verifyToken } from '@/lib/auth'
import { z } from 'zod'

const classSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional().nullable(),
  startTime: z.string().refine((val) => !isNaN(new Date(val).getTime()), {
    message: 'Invalid start date/time',
  }),
  endTime: z.string().refine((val) => !isNaN(new Date(val).getTime()), {
    message: 'Invalid end date/time',
  }),
  capacity: z.coerce.number().int().positive(),
  trainerId: z.string().optional().nullable(),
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

    const classes = await prisma.class.findMany({
      where: { gymId },
      orderBy: { startTime: 'asc' },
      include: { bookings: true, trainer: true },
    })

    return NextResponse.json({ classes })
  } catch (error) {
    console.error('Get classes error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const gymId = await getGymIdFromRequest(request)
    if (!gymId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const parsed = classSchema.safeParse(body)
    if (!parsed.success) {
      console.log('Class validation error:', JSON.stringify(parsed.error.flatten()))
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 })
    }

    const cls = await prisma.class.create({
      data: {
        name: parsed.data.name,
        description: parsed.data.description,
        startTime: new Date(parsed.data.startTime),
        endTime: new Date(parsed.data.endTime),
        capacity: parsed.data.capacity ? Number(parsed.data.capacity) : 0,
        gymId,
        trainerId: parsed.data.trainerId && parsed.data.trainerId !== '' ? parsed.data.trainerId : null,
      },
    })

    return NextResponse.json({ class: cls }, { status: 201 })
  } catch (error) {
    console.error('Create class error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}