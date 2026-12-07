import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken } from './src/lib/auth'

const PUBLIC_PATHS = ['/login', '/register', '/onboarding', '/api/auth/login', '/api/auth/register']
const PROTECTED_PREFIXES = ['/dashboard', '/api/']

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p))
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))

  if (isPublic) return NextResponse.next()

  // Allow all for now - auth is handled client-side
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next|favicon.ico|.*\\.png$).*)'],
}