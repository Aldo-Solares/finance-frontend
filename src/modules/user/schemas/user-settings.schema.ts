// @/modules/user/schemas/user-settings.schema.ts

import { z } from 'zod'

import { PROFILE_IMAGE_BACKGROUNDS } from '@/modules/user/constants/profile-image.constants'

// ===================
// USER SETTINGS
// ===================

const reminderDays = z.literal([0, 1, 3, 5, 7])

export const UserSettingsSchema = z.object({
  userSettingsId: z.number(),
  userId: z.number(),
  profileImageBackground: z.enum(PROFILE_IMAGE_BACKGROUNDS),
  darkMode: z.boolean(),
  tradingUsEnabled: z.boolean(),
  tradingMxEnabled: z.boolean(),
  tradingDisplayCurrency: z.enum(['MXN', 'USD']),
  defaultDebtorId: z.number().int().nullable(),
  defaultUserCardId: z.number().int().nullable(),
  paymentReminderDays: reminderDays,
  paymentEmailReminderDays: reminderDays,
  overduePaymentNotifications: z.boolean(),
  hideAmounts: z.boolean(),
})

export const UpdateDebtPreferencesRequestSchema = UserSettingsSchema.pick({
  defaultDebtorId: true,
  defaultUserCardId: true,
  paymentReminderDays: true,
  paymentEmailReminderDays: true,
  overduePaymentNotifications: true,
  hideAmounts: true,
})

export type DebtPreferences = z.infer<typeof UpdateDebtPreferencesRequestSchema>

export type UserSettings = z.infer<typeof UserSettingsSchema>

// ===================
// UPDATE PROFILE IMAGE BACKGROUND
// ===================

export const UpdateProfileImageBackgroundRequestSchema = z.object({
  profileImageBackground: z.enum(PROFILE_IMAGE_BACKGROUNDS, {
    error: 'El fondo de la imagen de perfil no es válido',
  }),
})

export type UpdateProfileImageBackgroundRequest = z.infer<
  typeof UpdateProfileImageBackgroundRequestSchema
>

// ===================
// UPDATE DARKMODE
// ===================
export const UpdateDarkModeRequestSchema = z.object({
  active: z.boolean(),
})

export type UpdateDarkModeRequest = z.infer<typeof UpdateDarkModeRequestSchema>

export const UpdateTradingMarketsRequestSchema = z.object({
  tradingUsEnabled: z.boolean(),
  tradingMxEnabled: z.boolean(),
})

export type UpdateTradingMarketsRequest = z.infer<typeof UpdateTradingMarketsRequestSchema>

export const UpdateTradingDisplayCurrencyRequestSchema = z.object({
  currency: z.enum(['MXN', 'USD']),
})

export type UpdateTradingDisplayCurrencyRequest = z.infer<
  typeof UpdateTradingDisplayCurrencyRequestSchema
>
