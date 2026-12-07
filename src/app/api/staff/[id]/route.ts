import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionTokenFromRequest, verifyToken } from '@/lib/auth'
import { z } from 'zod'

const staffSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(10).optional(),
  role: z.enum(['GYM_OWNER', 'GYM_MANAGER', 'TRAINER', 'RECEPTIONIST']).optional(),
  workingHours: z.string().optional().nullable(),
})

async function getGymIdFromRequest(request: NextRequest): Promise<string | null> {
  const token = getSessionTokenFromRequest(request)
  if (!token) return null
  const payload = verifyToken(token)
  if (!payload || payload.type !== 'access') return null
  return payload.gymId || null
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
    const parsed = staffSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 })
    }

    const staff = await prisma.staffMember.findFirst({ where: { id, gymId } })
    if (!staff) {
      return NextResponse.json({ error: 'Staff member not found' }, { status: 404 })
    }

    const updated = await prisma.staffMember.update({
      where: { id },
      data: parsed.data,
    })

    return NextResponse.json({ staff: updated })
  } catch (error) {
    console.error('Update staff error:', error)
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
    const staff = await prisma.staffMember.findFirst({ where: { id, gymId } })
    if (!staff) {
      return NextResponse.json({ error: 'Staff member not found' }, { status: 404 })
    }

    await prisma.staffMember.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete staff error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
