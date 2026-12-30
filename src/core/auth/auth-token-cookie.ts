// @/core/auth/auth-token-cookie.ts
import { cookies } from 'next/headers'

import { AUTH_TOKEN_COOKIE } from '@/core/constants/auth.constants'

export async function setAuthTokenCookie(token: string): Promise<void> {
  const cookieStore = await cookies()

  cookieStore.set(AUTH_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: getTokenLifetimeSeconds(token),
  })
}

function getTokenLifetimeSeconds(token: string): number {
  const parts = token.split('.')
  if (parts.length !== 3) throw new Error('Sesión inválida')
  const { exp } = JSON.parse(
    Buffer.from(parts[1], 'base64url').toString('utf8'),
  ) as { exp?: unknown }
  const now = Math.floor(Date.now() / 1000)
  if (typeof exp !== 'number' || !Number.isSafeInteger(exp) || exp <= now) {
    throw new Error('Sesión inválida o vencida')
  }
  return exp - now
}
