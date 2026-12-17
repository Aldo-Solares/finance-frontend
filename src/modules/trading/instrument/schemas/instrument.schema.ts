// @/modules/trading/instrument/schemas/instrument.schema.ts

import { z } from 'zod'

import { requiredString } from '@/core/utils/zod-helpers'

// ===================
// INSTRUMENT
// ===================

export const InstrumentSchema = z.object({
  instrumentId: z.number(),
  symbol: z.string(),
  name: z.string(),
  currency: z.enum(['USD', 'MXN']),
  market: z.enum(['US', 'MX']),
  imagePath: z.string().nullable(),
  currentPrice: z.number().nullable(),
  priceUpdatedAt: z.string().nullable(),
})

export type Instrument = z.infer<typeof InstrumentSchema>

export const ExchangeRateSchema = z.object({
  baseCurrency: z.string(),
  quoteCurrency: z.string(),
  rate: z.number().nullable(),
  rateTimestamp: z.string().nullable(),
})

export type ExchangeRate = z.infer<typeof ExchangeRateSchema>

// ===================
// CREATE
// ===================

export const CreateInstrumentSchema = z.object({
  symbol: requiredString('El símbolo es obligatorio'),
  name: requiredString('El nombre del instrumento es obligatorio'),
  market: z.enum(['US', 'MX']),
  imagePath: z.string().nullable().optional(),
})

export type CreateInstrument = z.infer<typeof CreateInstrumentSchema>

// ===================
// UPDATE
// ===================

export const UpdateInstrumentSchema = z.object({
  symbol: requiredString('El símbolo es obligatorio'),
  name: requiredString('El nombre del instrumento es obligatorio'),
  market: z.enum(['US', 'MX']),
  imagePath: z.string().nullable().optional(),
})

export type UpdateInstrument = z.infer<typeof UpdateInstrumentSchema>
