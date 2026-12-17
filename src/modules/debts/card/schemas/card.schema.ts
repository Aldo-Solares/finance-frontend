// @/modules/debts/card/schemas/card.schema.ts

import { z } from 'zod'

import { requiredString } from '@/core/utils/zod-helpers'

// ===================
// CARD RESPONSE
// ===================

export const CardSchema = z.object({
  cardId: z.number().int(),
  bank: z.string(),
  cardName: z.string(),
  defaultMerchant: z.string().nullable().default(null),
  imagePath: z.string().nullable().optional().default(null),
  available: z.boolean(),
})

// ===================
// CREATE CARD
// ===================

export const CreateCardRequestSchema = z.object({
  bank: requiredString('El banco es obligatorio').max(
    100,
    'El banco no puede superar los 100 caracteres',
  ),
  cardName: requiredString('El nombre de la tarjeta es obligatorio').max(
    100,
    'El nombre de la tarjeta no puede superar los 100 caracteres',
  ),
  defaultMerchant: z
    .string()
    .trim()
    .max(100, 'El comercio no puede superar los 100 caracteres')
    .nullable(),
  imagePath: z
    .string()
    .trim()
    .regex(/^\/images\/cards\/(active|inactive)\/[\p{L}\p{N}][\p{L}\p{N} ._-]*\.png$/u, 'Usa una ruta PNG dentro de /images/cards/active o /images/cards/inactive')
    .max(255, 'La ruta de imagen es demasiado larga')
    .nullable(),
})

// ===================
// UPDATE CARD
// ===================

export const UpdateCardRequestSchema = z.object({
  bank: requiredString('El banco es obligatorio').max(
    100,
    'El banco no puede superar los 100 caracteres',
  ),
  cardName: requiredString('El nombre de la tarjeta es obligatorio').max(
    100,
    'El nombre de la tarjeta no puede superar los 100 caracteres',
  ),
  defaultMerchant: z
    .string()
    .trim()
    .max(100, 'El comercio no puede superar los 100 caracteres')
    .nullable(),
  imagePath: z
    .string()
    .trim()
    .regex(/^\/images\/cards\/(active|inactive)\/[\p{L}\p{N}][\p{L}\p{N} ._-]*\.png$/u, 'Usa una ruta PNG dentro de /images/cards/active o /images/cards/inactive')
    .max(255, 'La ruta de imagen es demasiado larga')
    .nullable(),
  available: z.boolean(),
})

// ===================
// TYPES
// ===================

export type Card = z.infer<typeof CardSchema>

export type CreateCardRequest = z.infer<typeof CreateCardRequestSchema>

export type UpdateCardRequest = z.infer<typeof UpdateCardRequestSchema>
