import { cookies } from 'next/headers'
import { verifyToken } from './auth'
import { prisma } from './prisma'

export interface Session {
  userId: string
  email: string
  name: string
  role: string
  gymId: string | null
  gymName?: string
  plan?: string
  trialDaysRemaining?: number
  subscriptionStatus?: string
}

export const SESSION_COOKIE = 'fitdesk_token'

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null

  const payload = verifyToken(token)
  if (!payload || payload.type !== 'access') return null

  const user = await prisma.userAccount.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, name: true, role: true, gymId: true },
  })
  if (!user) return null

  let gymName: string | undefined
  let plan: string | undefined
  let trialDaysRemaining: number | undefined
  let subscriptionStatus: string | undefined

  if (user.gymId) {
    const gym = await prisma.gym.findUnique({ where: { id: user.gymId } })
    if (gym) {
      gymName = gym.name
      plan = gym.plan
      subscriptionStatus = gym.subscriptionStatus
      if (gym.trialEndDate) {
        const diff = new Date(gym.trialEndDate).getTime() - Date.now()
        trialDaysRemaining = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
      }
    }
  }

  return {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    gymId: user.gymId,
    gymName,
    plan,
    trialDaysRemaining,
    subscriptionStatus,
  }
}

export async function requireSession(): Promise<Session> {
  const session = await getSession()
  if (!session) {
    const { redirect } = await import('next/navigation')
    redirect('/login')
    throw new Error('Redirect')
  }
  return session
}

export async function requireGymSession(): Promise<Session & { gymId: string }> {
  const session = await requireSession()
  if (!session.gymId) {
    const { redirect } = await import('next/navigation')
    redirect('/onboarding')
  }
  return { ...session, gymId: session.gymId! }
}