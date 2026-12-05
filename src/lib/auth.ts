import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-dev'

export interface SessionUser {
  id: string
  email: string
  name: string
  role: string
  gymId?: string
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function signToken(payload: { userId: string; email: string; role: string; gymId?: string; type: string }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string): any {
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    return decoded
  } catch (e) {
    return null
  }
}

export async function authenticate(email: string, password: string) {
  // We'll use prisma from a dynamic import to avoid circular deps
  const { prisma } = await import('./prisma')
  const user = await prisma.userAccount.findUnique({
    where: { email },
  })
  if (!user) {
    return { user: null, error: 'Invalid credentials' }
  }
  const valid = await verifyPassword(password, user.passwordHash)
  if (!valid) {
    return { user: null, error: 'Invalid credentials' }
  }
  const sessionUser: SessionUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    gymId: user.gymId || undefined,
  }
  const token = signToken({ userId: user.id, email: user.email, role: user.role, gymId: user.gymId || undefined, type: 'access' })
  return { user: sessionUser, token }
}

export function getSessionTokenFromRequest(request: any): string | null {
  const authHeader = request.headers?.get('authorization')
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7)
  }
  const cookie = request.cookies.get?.('fitdesk_token')
  if (cookie) {
    return cookie.value
  }
  const cookiesHeader = request.headers?.get?.('cookie')
  if (cookiesHeader) {
    const cookies = cookiesHeader.split(';')
    for (let cookie of cookies) {
      cookie = cookie.trim()
      if (cookie.startsWith('fitdesk_token=')) {
        return cookie.split('=')[1]
      }
    }
  }
  return null
}
