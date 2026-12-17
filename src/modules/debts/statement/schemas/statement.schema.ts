// @/modules/debts/statement/schemas/statement.schema.ts

import { z } from 'zod'

import { STATEMENT_STATUS_VALUES } from '@/modules/debts/statement/constants/statement.constants'
import { UserCardTypeSchema } from '@/modules/debts/user-card/schemas/user-card.schema'
import { requiredNumber, requiredString } from '@/core/utils/zod-helpers'

const nullableDateSchema = z.string().nullable()
const requiredDateSchema = requiredString('La fecha es obligatoria').refine(
  isValidIsoDate,
  'Selecciona una fecha válida',
)

function isValidIsoDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12) return false
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return day >= 1 && day <= daysInMonth
}

function validateStatementDates(
  value: { periodEnd: string; paymentDate: string },
  context: z.RefinementCtx,
) {
  if (
    isValidIsoDate(value.periodEnd) &&
    isValidIsoDate(value.paymentDate) &&
    value.paymentDate <= value.periodEnd
  ) {
    context.addIssue({
      code: 'custom',
      path: ['paymentDate'],
      message: 'La fecha de pago debe ser posterior al fin del periodo',
    })
  }
}

// ===================
// STATUS
// ===================

export const StatementStatusSchema = z.enum(STATEMENT_STATUS_VALUES)

export type StatementStatus = z.infer<typeof StatementStatusSchema>

// ===================
// STATEMENT
// ===================

export const StatementSchema = z.object({
  statementId: z.number().int(),
  userCardId: z.number().int(),
  cardId: z.number().int(),
  bank: z.string(),
  cardName: z.string(),
  cardType: UserCardTypeSchema,
  titularName: z.string().nullable(),
  defaultMerchant: z.string().nullable().default(null),
  year: z.number().int(),
  month: z.number().int().min(1).max(12),
  periodStart: nullableDateSchema,
  periodEnd: nullableDateSchema,
  paymentDate: nullableDateSchema,
  status: StatementStatusSchema,
  paid: z.boolean(),
  notes: z.string().nullable(),
})

export const StatementNextPaymentDebtorSchema = z.object({
  debtorId: z.number().int(),
  debtorName: z.string(),
  totalPending: z.number(),
  pendingEntries: z.number().int(),
  pendingEntryIds: z.array(z.number().int()),
})

export const StatementNextPaymentSchema = z.object({
  statementId: z.number().int(),
  userCardId: z.number().int(),
  cardId: z.number().int(),
  bank: z.string(),
  cardName: z.string(),
  cardType: UserCardTypeSchema,
  titularName: z.string().nullable(),
  statementYear: z.number().int(),
  statementMonth: z.number().int(),
  paymentDate: z.string().nullable(),
  totalPending: z.number(),
  pendingEntries: z.number().int(),
  debtors: z.array(StatementNextPaymentDebtorSchema),
})

// ===================
// CREATE
// ===================

export const CreateStatementRequestSchema = z.object({
  userCardId: requiredNumber(
    'Selecciona una tarjeta',
    'La tarjeta seleccionada no es válida',
  )
    .int('La tarjeta seleccionada no es válida')
    .positive('La tarjeta seleccionada no es válida'),
  periodEnd: requiredDateSchema,
  paymentDate: requiredDateSchema,
}).superRefine(validateStatementDates)

// ===================
// UPDATE
// ===================

export const UpdateStatementRequestSchema = z.object({
  userCardId: requiredNumber(
    'Selecciona una tarjeta',
    'La tarjeta seleccionada no es válida',
  )
    .int('La tarjeta seleccionada no es válida')
    .positive('La tarjeta seleccionada no es válida'),
  periodEnd: requiredDateSchema,
  paymentDate: requiredDateSchema,
  notes: z.string().nullable(),
}).superRefine(validateStatementDates)

// ===================
// ===================
// DATE SUGGESTION
// ===================

export const StatementDateSuggestionSchema = z.object({
  periodStart: nullableDateSchema,
  periodEnd: nullableDateSchema,
  paymentDate: nullableDateSchema,
})

// ===================
// TYPES
// ===================

export type Statement = z.infer<typeof StatementSchema>
export type StatementNextPayment = z.infer<typeof StatementNextPaymentSchema>

export type CreateStatementRequest = z.infer<
  typeof CreateStatementRequestSchema
>

export type UpdateStatementRequest = z.infer<
  typeof UpdateStatementRequestSchema
>

export type StatementDateSuggestion = z.infer<
  typeof StatementDateSuggestionSchema
>
