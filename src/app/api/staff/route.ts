import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionTokenFromRequest, verifyToken } from '@/lib/auth'
import { z } from 'zod'

const staffSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  role: z.enum(['GYM_OWNER', 'GYM_MANAGER', 'TRAINER', 'RECEPTIONIST']).default('RECEPTIONIST'),
  workingHours: z.string().optional().nullable(),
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

    const staff = await prisma.staffMember.findMany({
      where: { gymId },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ staff })
  } catch (error) {
    console.error('Get staff error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const gymId = await getGymIdFromRequest(request)
    if (!gymId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const parsed = staffSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 })
    }

    const existing = await prisma.staffMember.findUnique({
      where: { gymId_email: { gymId, email: parsed.data.email } },
    })
    if (existing) {
      return NextResponse.json({ error: 'A staff member with this email already exists in this gym' }, { status: 409 })
    }

    const staff = await prisma.staffMember.create({
      data: {
        ...parsed.data,
        gymId,
      },
    })

    return NextResponse.json({ staff }, { status: 201 })
  } catch (error) {
    console.error('Create staff error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
