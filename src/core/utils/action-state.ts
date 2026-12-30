// @/core/utils/action-state.ts

import { unstable_rethrow } from 'next/navigation'
import { ApiError } from '@/core/utils/extract-error-message'

export type ActionState<T = null> = {
  success: boolean
  message: string | null
  data: T | null
  fieldErrors?: Record<string, string>
}

// ===================
// RESULT HELPERS
// ===================

export const actionSuccess = <T>(
  data: T,
  message: string | null = null,
): ActionState<T> => ({
  success: true,
  message,
  data,
})

export const actionError = <T = null>(message: string, fieldErrors?: Record<string, string>): ActionState<T> => ({
  success: false,
  message,
  data: null,
  ...(fieldErrors ? { fieldErrors } : {}),
})

export function validationActionError<T = null>(
  issues: readonly { path: readonly PropertyKey[]; message: string }[],
  fallback: string,
): ActionState<T> {
  const fieldErrors: Record<string, string> = {}
  for (const issue of issues) {
    const field = issue.path[0]
    if (typeof field === 'string' && !fieldErrors[field]) fieldErrors[field] = issue.message
  }
  return actionError(issues[0]?.message ?? fallback, fieldErrors)
}

// ===================
// ACTION WRAPPER
// ===================

export async function withActionState<T>(
  action: () => Promise<T>,
  fallbackMessage: string,
  successMessage: string | null = null,
): Promise<ActionState<T>> {
  try {
    const result = await action()

    return actionSuccess(result, successMessage)
  } catch (error) {
    unstable_rethrow(error)
    return actionError(error instanceof ApiError ? error.message : fallbackMessage)
  }
}
