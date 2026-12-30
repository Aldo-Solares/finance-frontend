// @/core/api/api-server.ts

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import { AUTH_TOKEN_COOKIE } from '@/core/constants/auth.constants'
import { ApiError, extractErrorMessage } from '@/core/utils/extract-error-message'

const getApiUrl = (): string => {
  const apiUrl = process.env.API_URL

  if (!apiUrl) {
    throw new Error('La URL del API no está configurada')
  }

  return apiUrl.replace(/\/$/, '')
}

export const fetchServer = async (
  endpoint: string,
  options: RequestInit = {},
): Promise<Response> => {
  const cookieStore = await cookies()

  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value

  if (!token) {
    redirect('/auth/login')
  }

  const normalizedEndpoint = endpoint.startsWith('/')
    ? endpoint
    : `/${endpoint}`

  const headers = new Headers(options.headers)

  headers.set('Authorization', `Bearer ${token}`)

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${getApiUrl()}${normalizedEndpoint}`, {
    ...options,
    headers,
    cache: 'no-store',
    redirect: 'error',
  })

  if (response.status === 403) redirect('/forbidden')
  if (response.status === 401) {
    redirect('/auth/login')
  }

  if (!response.ok) {
    const message = await extractErrorMessage(response)

    throw new ApiError(message)
  }

  return response
}
