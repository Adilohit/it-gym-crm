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

    const [
      membersCount,
      classesCount,
      revenue,
      bookingsToday,
      expiringMembers,
      upcomingClasses,
      recentPayments,
      gym,
    ] = await Promise.all([
      prisma.gymMember.count({
        where: { gymId, membershipStatus: 'ACTIVE' },
      }),
      prisma.class.count({
        where: {
          gymId,
          startTime: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lte: new Date(new Date().setDate(new Date().getDate() + 7)),
          },
        },
      }),
      prisma.payment.aggregate({
        where: {
          gymId,
          status: 'COMPLETED',
          transactionDate: {
            gte: new Date(new Date().setDate(1)),
          },
        },
        _sum: { amount: true },
      }),
      prisma.booking.count({
        where: {
          gymId,
          status: 'CONFIRMED',
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.gymMember.findMany({
        where: {
          gymId,
          membershipStatus: 'ACTIVE',
          membershipExpiryDate: {
            lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          },
        },
        orderBy: { membershipExpiryDate: 'asc' },
        take: 5,
      }),
      prisma.class.findMany({
        where: {
          gymId,
          startTime: { gte: new Date() },
        },
        orderBy: { startTime: 'asc' },
        take: 5,
      }),
      prisma.payment.findMany({
        where: { gymId },
        orderBy: { transactionDate: 'desc' },
        take: 5,
        include: { gymMember: true },
      }),
      prisma.gym.findUnique({
        where: { id: gymId },
      }),
    ])

    return NextResponse.json({
      membersCount,
      classesCount,
      revenue: revenue._sum.amount || 0,
      bookingsToday,
      expiringMembers,
      upcomingClasses,
      recentPayments,
      gym,
    })
  } catch (error) {
    console.error('Get dashboard stats error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}