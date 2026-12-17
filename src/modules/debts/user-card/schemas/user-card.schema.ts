// @/modules/debts/user-card/schemas/user-card.schema.ts
import { z } from 'zod'

import { requiredNumber } from '@/core/utils/zod-helpers'

export const UserCardTypeSchema = z.enum(['PRIMARY', 'EXTENSION'])

// ===================
// USER CARD RESPONSE
// ===================

export const UserCardSchema = z.object({
  userCardId: z.number().int(),
  userId: z.number().int(),
  cardId: z.number().int(),
  bank: z.string(),
  cardName: z.string(),
  visible: z.boolean(),
  cardType: UserCardTypeSchema,
  titularName: z.string().nullable(),
})

export const UpdateUserCardVisibilityRequestSchema = z.object({
  visible: z.boolean(),
})

// ===================
// CREATE USER CARD
// ===================

export const CreateUserCardRequestSchema = z.object({
  cardId: requiredNumber(
    'Selecciona una tarjeta',
    'La tarjeta seleccionada no es válida',
  )
    .int('La tarjeta seleccionada no es válida')
    .positive('La tarjeta seleccionada no es válida'),
  cardType: UserCardTypeSchema,
  titularName: z.string().trim().max(100).nullable(),
})

// ===================
// TYPES
// ===================

export type UserCard = z.infer<typeof UserCardSchema>
export type UserCardType = z.infer<typeof UserCardTypeSchema>

export function getUserCardLabel(userCard: Pick<UserCard, 'bank' | 'cardName' | 'cardType' | 'titularName'>) {
  const extension = userCard.cardType === 'EXTENSION'
    ? ` · Extensión${userCard.titularName ? ` de ${userCard.titularName}` : ''}`
    : ''
  return `${userCard.bank} · ${userCard.cardName}${extension}`
}

export type CreateUserCardRequest = z.infer<typeof CreateUserCardRequestSchema>
export type UpdateUserCardVisibilityRequest = z.infer<
  typeof UpdateUserCardVisibilityRequestSchema
>
