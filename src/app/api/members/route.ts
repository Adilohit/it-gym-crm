import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionTokenFromRequest, verifyToken } from '@/lib/auth'
import { z } from 'zod'

const memberSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  membershipType: z.string().min(1),
  membershipStartDate: z.string().min(1),
  membershipExpiryDate: z.string().min(1),
  membershipStatus: z.enum(['ACTIVE', 'EXPIRED', 'PAUSED', 'CANCELLED']).default('ACTIVE'),
  paymentStatus: z.string().default('PENDING'),
  trainerId: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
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

    const members = await prisma.gymMember.findMany({
      where: { gymId },
    })

    return NextResponse.json({ members })
  } catch (error) {
    console.error('Get members error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const gymId = await getGymIdFromRequest(request)
    if (!gymId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const parsed = memberSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 })
    }

    const existing = await prisma.gymMember.findUnique({
      where: { gymId_email: { gymId, email: parsed.data.email } },
    })
    if (existing) {
      return NextResponse.json({ error: 'A member with this email already exists in this gym' }, { status: 409 })
    }

    const member = await prisma.gymMember.create({
      data: {
        ...parsed.data,
        gymId,
        membershipStartDate: new Date(parsed.data.membershipStartDate),
        membershipExpiryDate: new Date(parsed.data.membershipExpiryDate),
      },
    })

    return NextResponse.json({ member }, { status: 201 })
  } catch (error) {
    console.error('Create member error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}