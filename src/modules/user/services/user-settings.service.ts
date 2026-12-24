// @/modules/user/services/user-settings.service.ts

import { fetchServer } from '@/core/api/api-server'
import { z } from 'zod'
import { parseApiResponse } from '@/core/api/api-response'

import {
  UserSettingsSchema,
  type UpdateDarkModeRequest,
  type UpdateProfileImageBackgroundRequest,
  type UpdateStatementCutoffReminderRequest,
  type UpdateTradingMarketsRequest,
  type UpdateTradingDisplayCurrencyRequest,
  type UserSettings,
  type DebtPreferences,
} from '@/modules/user/schemas/user-settings.schema'

// ===================
// CURRENT USER SETTINGS
// ===================

export async function getCurrentUserSettings(): Promise<UserSettings> {
  const response = await fetchServer('/user-settings/me', {
    method: 'GET',
  })

  return parseApiResponse(
    response,
    UserSettingsSchema,
    'No fue posible obtener la configuración del usuario',
  )
}

export async function updateDebtPreferences(request: DebtPreferences): Promise<UserSettings> {
  const response = await fetchServer('/user-settings/me/debt-preferences', {
    method: 'PATCH',
    body: JSON.stringify(request),
  })
  return parseApiResponse(response, UserSettingsSchema, 'No fue posible guardar las preferencias')
}

const PaymentRemindersSchema = z.array(z.object({
  statementId: z.number().int(),
  cardName: z.string(),
  paymentDate: z.string(),
  daysUntilPayment: z.number().int(),
}))

export async function getPaymentReminders() {
  const response = await fetchServer('/user-settings/me/payment-reminders', { method: 'GET' })
  return parseApiResponse(response, PaymentRemindersSchema, 'No fue posible obtener los avisos')
}

// ===================
// UPDATE STATEMENT CUTOFF REMINDER
// ===================

export async function updateStatementCutoffReminder(
  request: UpdateStatementCutoffReminderRequest,
): Promise<UserSettings> {
  const response = await fetchServer(
    '/user-settings/me/statement-cutoff-reminder',
    {
      method: 'PATCH',
      body: JSON.stringify(request),
    },
  )

  return parseApiResponse(
    response,
    UserSettingsSchema,
    'No fue posible actualizar la preferencia de recordatorio',
  )
}

// ===================
// UPDATE PROFILE IMAGE BACKGROUND
// ===================

export async function updateProfileImageBackground(
  request: UpdateProfileImageBackgroundRequest,
): Promise<UserSettings> {
  const response = await fetchServer(
    '/user-settings/me/profile-image-background',
    {
      method: 'PATCH',
      body: JSON.stringify(request),
    },
  )

  return parseApiResponse(
    response,
    UserSettingsSchema,
    'No fue posible actualizar el fondo de la imagen de perfil',
  )
}

// ===================
// UPDATE DARKMODE
// ===================
export async function updateDarkMode(
  request: UpdateDarkModeRequest,
): Promise<UserSettings> {
  const response = await fetchServer('/user-settings/me/dark-mode', {
    method: 'PATCH',
    body: JSON.stringify(request),
  })

  return parseApiResponse(
    response,
    UserSettingsSchema,
    'No fue posible actualizar la preferencia de modo oscuro',
  )
}

export async function updateTradingMarkets(
  request: UpdateTradingMarketsRequest,
): Promise<UserSettings> {
  const response = await fetchServer('/user-settings/me/trading-markets', {
    method: 'PATCH',
    body: JSON.stringify(request),
  })

  return parseApiResponse(
    response,
    UserSettingsSchema,
    'No fue posible actualizar los mercados de trading',
  )
}

export async function updateTradingDisplayCurrency(
  request: UpdateTradingDisplayCurrencyRequest,
): Promise<UserSettings> {
  const response = await fetchServer('/user-settings/me/trading-display-currency', {
    method: 'PATCH',
    body: JSON.stringify(request),
  })

  return parseApiResponse(
    response,
    UserSettingsSchema,
    'No fue posible actualizar la moneda de visualización de trading',
  )
}
