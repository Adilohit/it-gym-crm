import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, signToken } from '@/lib/auth'
import { z } from 'zod'

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  gymName: z.string().min(2),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 })
    }
    const { name, email, password, gymName } = parsed.data

    const existing = await prisma.userAccount.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 })
    }

    const passwordHash = await hashPassword(password)
    const trialEndDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)

    const gym = await prisma.gym.create({
      data: {
        name: gymName,
        ownerId: '',
        plan: 'starter',
        planPrice: 0,
        trialStartDate: new Date(),
        trialEndDate,
        trialDaysRemaining: 14,
        subscriptionStatus: 'TRIAL_ACTIVE',
      },
    })

    const user = await prisma.userAccount.create({
      data: {
        email,
        passwordHash,
        name,
        role: 'GYM_OWNER',
        gymId: gym.id,
      },
    })

    await prisma.gym.update({ where: { id: gym.id }, data: { ownerId: user.id } })

    const token = signToken({ userId: user.id, email: user.email, role: user.role, gymId: gym.id, type: 'access' })

    const response = NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role, gymId: gym.id },
      gym: { id: gym.id, name: gym.name },
    })
    response.cookies.set('fitdesk_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })
    return response
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}