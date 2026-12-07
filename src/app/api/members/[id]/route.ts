import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionTokenFromRequest, verifyToken } from '@/lib/auth'
import { z } from 'zod'

const updateMemberSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(10).optional(),
  membershipType: z.string().min(1).optional(),
  membershipStartDate: z.string().min(1).optional(),
  membershipExpiryDate: z.string().min(1).optional(),
  membershipStatus: z.enum(['ACTIVE', 'EXPIRED', 'PAUSED', 'CANCELLED']).optional(),
  paymentStatus: z.string().optional(),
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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const gymId = await getGymIdFromRequest(request)
    if (!gymId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const member = await prisma.gymMember.findFirst({
      where: { id, gymId },
    })

    if (!member) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 })
    }

    return NextResponse.json({ member })
  } catch (error) {
    console.error('Get member error:', error)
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
    const parsed = updateMemberSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 })
    }

    const member = await prisma.gymMember.findFirst({ where: { id, gymId } })
    if (!member) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 })
    }

    const updateData: any = { ...parsed.data }

    if (parsed.data.membershipStartDate) {
      updateData.membershipStartDate = new Date(parsed.data.membershipStartDate)
    }
    if (parsed.data.membershipExpiryDate) {
      updateData.membershipExpiryDate = new Date(parsed.data.membershipExpiryDate)
    }

    const updated = await prisma.gymMember.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({ member: updated })
  } catch (error) {
    console.error('Update member error:', error)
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
    const member = await prisma.gymMember.findFirst({ where: { id, gymId } })
    if (!member) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 })
    }

    await prisma.gymMember.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete member error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}