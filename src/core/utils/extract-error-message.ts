// @/core/utils/extract-error-message.ts

import { z } from 'zod'

export class ApiError extends Error {}

const ErrorResponseSchema = z.object({
  message: z.string().max(500).nullable().optional(),
})

export const extractErrorMessage = async (
  response: Response,
): Promise<string> => {
  const fallbackMessage = `No fue posible completar la solicitud (código ${response.status})`

  if (response.status < 400 || response.status >= 500) return fallbackMessage

  const text = await response.text()

  if (!text) {
    return fallbackMessage
  }

  try {
    const json: unknown = JSON.parse(text)

    const result = ErrorResponseSchema.safeParse(json)

    if (result.success && result.data.message) {
      return result.data.message
    }
  } catch {
    return fallbackMessage
  }

  return fallbackMessage
}
