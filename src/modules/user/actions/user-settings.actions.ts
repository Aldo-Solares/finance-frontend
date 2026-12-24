// @/modules/user/actions/user-settings.actions.ts

'use server'

import { validationActionError } from '@/core/utils/action-state'

import { revalidatePath } from 'next/cache'

import { type ActionState, withActionState } from '@/core/utils/action-state'

import {
  UpdateDarkModeRequestSchema,
  UpdateProfileImageBackgroundRequestSchema,
  UpdateStatementCutoffReminderRequestSchema,
  UpdateTradingMarketsRequestSchema,
  UpdateTradingDisplayCurrencyRequestSchema,
  UpdateDebtPreferencesRequestSchema,
  type UserSettings,
} from '@/modules/user/schemas/user-settings.schema'

import {
  updateDarkMode,
  updateProfileImageBackground,
  updateStatementCutoffReminder,
  updateTradingMarkets,
  updateTradingDisplayCurrency,
  updateDebtPreferences,
} from '@/modules/user/services/user-settings.service'

// ===================
// UPDATE STATEMENT CUTOFF REMINDER
// ===================

export async function updateStatementCutoffReminderAction(
  _previousState: ActionState<UserSettings>,
  formData: FormData,
): Promise<ActionState<UserSettings>> {
  const parsed = UpdateStatementCutoffReminderRequestSchema.safeParse({
    statementCutoffReminder: formData.get('statementCutoffReminder') === 'true',
  })

  if (!parsed.success) {
    return validationActionError(
      parsed.error.issues,
      'La preferencia de recordatorio no es válida',
    )
  }

  return withActionState(async () => {
    const result = await updateStatementCutoffReminder(parsed.data)

    revalidatePath('/user/settings')

    return result
  }, 'No fue posible actualizar la preferencia de recordatorio')
}

// ===================
// UPDATE PROFILE IMAGE BACKGROUND
// ===================

export async function updateProfileImageBackgroundAction(
  _previousState: ActionState<UserSettings>,
  formData: FormData,
): Promise<ActionState<UserSettings>> {
  const parsed = UpdateProfileImageBackgroundRequestSchema.safeParse({
    profileImageBackground: formData.get('profileImageBackground'),
  })

  if (!parsed.success) {
    return validationActionError(
      parsed.error.issues,
      'El fondo de la imagen de perfil no es válido',
    )
  }

  return withActionState(async () => {
    const result = await updateProfileImageBackground(parsed.data)

    revalidatePath('/user/settings')

    return result
  }, 'No fue posible actualizar el fondo de la imagen de perfil')
}

// ===================
// UPDATE DARKMODE
// ===================
export async function updateDarkModeAction(
  _previousState: ActionState<UserSettings>,
  formData: FormData,
): Promise<ActionState<UserSettings>> {
  const parsed = UpdateDarkModeRequestSchema.safeParse({
    active: formData.get('active') === 'true',
  })

  if (!parsed.success) {
    return validationActionError(
      parsed.error.issues,
      'La preferencia de modo oscuro no es válida',
    )
  }

  return withActionState(async () => {
    const result = await updateDarkMode(parsed.data)
    revalidatePath('/user/settings')
    return result
  }, 'No fue posible actualizar la preferencia de modo oscuro')
}

export async function updateTradingMarketsAction(
  _previousState: ActionState<UserSettings>,
  formData: FormData,
): Promise<ActionState<UserSettings>> {
  const parsed = UpdateTradingMarketsRequestSchema.safeParse({
    tradingUsEnabled: formData.get('tradingUsEnabled') === 'true',
    tradingMxEnabled: formData.get('tradingMxEnabled') === 'true',
  })

  if (!parsed.success) {
    return validationActionError(
      parsed.error.issues,
      'Las preferencias de trading no son válidas',
    )
  }

  return withActionState(async () => {
    const result = await updateTradingMarkets(parsed.data)
    revalidatePath('/user/settings')
    revalidatePath('/', 'layout')
    return result
  }, 'No fue posible actualizar los mercados de trading')
}

export async function updateTradingDisplayCurrencyAction(
  _previousState: ActionState<UserSettings>,
  formData: FormData,
): Promise<ActionState<UserSettings>> {
  const parsed = UpdateTradingDisplayCurrencyRequestSchema.safeParse({
    currency: formData.get('currency'),
  })

  if (!parsed.success) {
    return validationActionError(parsed.error.issues, 'La moneda no es válida')
  }

  return withActionState(async () => {
    const result = await updateTradingDisplayCurrency(parsed.data)
    revalidatePath('/user/settings')
    revalidatePath('/dashboard/usa')
    revalidatePath('/dashboard/mexico')
    revalidatePath('/trading/trade')
    revalidatePath('/trading/mx')
    revalidatePath('/main')
    return result
  }, 'No fue posible actualizar la moneda de trading')
}

export async function updateDebtPreferencesAction(
  _previousState: ActionState<UserSettings>,
  formData: FormData,
): Promise<ActionState<UserSettings>> {
  const nullableId = (key: string) => {
    const value = formData.get(key)
    return value === null || value === '' ? null : Number(value)
  }
  const parsed = UpdateDebtPreferencesRequestSchema.safeParse({
    defaultDebtorId: nullableId('defaultDebtorId'),
    defaultUserCardId: nullableId('defaultUserCardId'),
    paymentReminderDays: Number(formData.get('paymentReminderDays')),
    overduePaymentNotifications:
      formData.get('overduePaymentNotifications') === 'true',
    hideAmounts: formData.get('hideAmounts') === 'true',
  })
  if (!parsed.success) return { success: false, message: null, data: null }
  try {
    const data = await updateDebtPreferences(parsed.data)
    revalidatePath('/', 'layout')
    return { success: true, message: null, data }
  } catch {
    return { success: false, message: null, data: null }
  }
}
