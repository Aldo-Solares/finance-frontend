// @/modules/debts/debtor/schemas/debtor.schema.ts

import { z } from 'zod'

export const DebtorSchema = z.object({
  debtorId: z.number().int(),
  name: z.string(),
  active: z.boolean(),
})

export type Debtor = z.infer<typeof DebtorSchema>

export const DebtorNameSchema = z.string().trim().min(1, 'El nombre es obligatorio').max(150, 'El nombre no puede superar los 150 caracteres')

export const CreateDebtorRequestSchema = z.object({ name: DebtorNameSchema })

export const UpdateDebtorRequestSchema = z.object({
  name: DebtorNameSchema,
  active: z.boolean(),
})

export type CreateDebtorRequest = z.infer<typeof CreateDebtorRequestSchema>
export type UpdateDebtorRequest = z.infer<typeof UpdateDebtorRequestSchema>
