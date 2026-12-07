import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionTokenFromRequest, verifyToken } from '@/lib/auth'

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

    const gym = await prisma.gym.findUnique({
      where: { id: gymId },
    })

    if (!gym) {
      return NextResponse.json({ error: 'Gym not found' }, { status: 404 })
    }

    return NextResponse.json({ gym })
  } catch (error) {
    console.error('Get gym error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const gymId = await getGymIdFromRequest(request)
    if (!gymId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { name, plan, subscriptionStatus } = body

    const updateData: any = {}

    if (name) updateData.name = name
    if (plan) updateData.plan = plan
    if (subscriptionStatus) updateData.subscriptionStatus = subscriptionStatus

    const updated = await prisma.gym.update({
      where: { id: gymId },
      data: updateData,
    })

    return NextResponse.json({ gym: updated }, { status: 200 })
  } catch (error) {
    console.error('Update gym error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}