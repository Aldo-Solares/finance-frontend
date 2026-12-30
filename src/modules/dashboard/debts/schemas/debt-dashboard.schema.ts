// @/modules/dashboard/debts/schemas/debt-dashboard.schema.ts

import { z } from 'zod'
import { UserCardTypeSchema } from '@/modules/debts/user-card/schemas/user-card.schema'

export const DebtDashboardStatusSchema = z.enum([
  'UPCOMING',
  'ACTIVE',
  'PAYMENT_PENDING',
  'CLOSED',
])

export const DebtDashboardFilterSchema = z.object({
  year: z.number().int().min(0).optional(),
  month: z.number().int().min(0).max(12).optional(),
  userCardId: z.number().int().positive().optional(),
  categoryId: z.number().int().positive().optional(),
  debtorId: z.number().int().positive().optional(),
})

export const DebtDashboardCardSchema = z.object({
  userCardId: z.number(),
  cardId: z.number(),
  bank: z.string(),
  cardName: z.string(),
  cardType: UserCardTypeSchema,
  titularName: z.string().nullable(),
  totalExpenses: z.number(),
  totalPaid: z.number(),
  totalPending: z.number(),
  totalEntries: z.number(),
  percentage: z.number(),
})

export const DebtDashboardConceptSchema = z.object({
  categoryId: z.number(),
  categoryName: z.string(),
  totalExpenses: z.number(),
  totalEntries: z.number(),
  percentage: z.number(),
})

export const DebtDashboardCardCategorySchema = z.object({
  userCardId: z.number(),
  cardId: z.number(),
  bank: z.string(),
  cardName: z.string(),
  cardType: UserCardTypeSchema,
  titularName: z.string().nullable(),
  imagePath: z.string().nullable(),
  categoryId: z.number(),
  categoryName: z.string(),
  totalExpenses: z.number(),
})

export const DebtDashboardStatementSchema = z.object({
  statementId: z.number(),
  userCardId: z.number(),
  cardId: z.number(),
  bank: z.string(),
  cardName: z.string(),
  cardType: UserCardTypeSchema,
  titularName: z.string().nullable(),
  year: z.number(),
  month: z.number(),
  paymentDate: z.string().nullable(),
  paid: z.boolean(),
  status: DebtDashboardStatusSchema,
  pendingByDebtor: z.record(z.string(), z.number()),
  totalExpenses: z.number(),
  totalPaid: z.number(),
  totalPending: z.number(),
  totalEntries: z.number(),
})

export const DebtDashboardMonthSchema = z.object({
  year: z.number(),
  month: z.number(),
  totalExpenses: z.number(),
  totalPaid: z.number(),
  totalPending: z.number(),
})

export const DebtDashboardMsiPurchaseSchema = z.object({
  msiPurchaseId: z.number().int(),
  userCardId: z.number().int(),
  description: z.string(),
  purchaseDate: z.string().nullable(),
  merchant: z.string().nullable(),
  bank: z.string(),
  cardName: z.string(),
  cardType: UserCardTypeSchema,
  titularName: z.string().nullable(),
  imagePath: z.string().nullable(),
  paidInstallments: z.number().int(),
  totalMonthlyPayments: z.number().int(),
  remainingInstallments: z.number().int(),
  monthlyAmount: z.number(),
})

export const DebtDashboardSchema = z.object({
  year: z.number(),
  month: z.number(),
  totalExpenses: z.number(),
  totalPaid: z.number(),
  totalPending: z.number(),
  totalEntries: z.number(),
  averageExpense: z.number(),
  cards: z.array(DebtDashboardCardSchema),
  categories: z.array(DebtDashboardConceptSchema),
  cardCategories: z.array(DebtDashboardCardCategorySchema),
  statements: z.array(DebtDashboardStatementSchema),
  debtors: z.array(z.object({ debtorId: z.number().int(), name: z.string() })),
  monthlyExpenses: z.array(DebtDashboardMonthSchema),
  msiPurchases: z.array(DebtDashboardMsiPurchaseSchema),
})

export type DebtDashboardStatus = z.infer<typeof DebtDashboardStatusSchema>

export type DebtDashboardFilter = z.infer<typeof DebtDashboardFilterSchema>

export type DebtDashboardCard = z.infer<typeof DebtDashboardCardSchema>

export type DebtDashboardConcept = z.infer<typeof DebtDashboardConceptSchema>

export type DebtDashboardCardCategory = z.infer<typeof DebtDashboardCardCategorySchema>

export type DebtDashboardStatement = z.infer<
  typeof DebtDashboardStatementSchema
>

export type DebtDashboardMonth = z.infer<typeof DebtDashboardMonthSchema>

export type DebtDashboardMsiPurchase = z.infer<
  typeof DebtDashboardMsiPurchaseSchema
>


export type DebtDashboard = z.infer<typeof DebtDashboardSchema>
