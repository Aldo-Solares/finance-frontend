// @/modules/dashboard/trading/schemas/trading-dashboard.schema.ts

import { z } from 'zod'

export const TradingDashboardPositionSchema = z.object({
  instrumentId: z.number(),
  symbol: z.string(),
  name: z.string(),
  imagePath: z.string().nullable(),
  currentPrice: z.number().nullable(),
  priceUpdatedAt: z.string().nullable(),
  quantity: z.number(),
  currentValue: z.number().nullable(),
  remainingCost: z.number(),
  projectedProfit: z.number().nullable(),
  portfolioPercentage: z.number().nullable(),
})

export const TradingDashboardMonthSchema = z.object({
  year: z.number(),
  month: z.number(),
  realizedProfit: z.number(),
})

export const TradingDashboardPurchaseSchema = z.object({
  tradeId: z.number(),
  symbol: z.string(),
  purchaseDate: z.string(),
  purchaseTotalCost: z.number(),
  quantity: z.number(),
})

export const TradingDashboardSchema = z.object({
  market: z.enum(['US', 'MX']),
  currency: z.string(),
  openPurchases: z.number(),
  currentValue: z.number(),
  remainingCost: z.number(),
  projectedProfit: z.number(),
  realizedProfit: z.number(),
  positionsWithoutQuote: z.number(),
  hasSales: z.boolean(),
  sixMonthRealizedProfit: z.number(),
  positions: z.array(TradingDashboardPositionSchema),
  monthlyRealizedProfit: z.array(TradingDashboardMonthSchema),
  recentPurchases: z.array(TradingDashboardPurchaseSchema),
})

export type TradingDashboard = z.infer<typeof TradingDashboardSchema>
export type TradingDashboardPosition = z.infer<typeof TradingDashboardPositionSchema>
