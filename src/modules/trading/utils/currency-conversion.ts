// @/modules/trading/utils/currency-conversion.ts

import type { TradingDashboard } from '@/modules/dashboard/trading/schemas/trading-dashboard.schema'

export type TradingCurrency = 'MXN' | 'USD'

/** Converts a displayed amount without changing its persisted/native value. */
export function convertTradingAmount(
  amount: number,
  sourceCurrency: TradingCurrency,
  displayCurrency: TradingCurrency,
  usdMxnRate: number | null,
): number | null {
  if (sourceCurrency === displayCurrency) return amount
  if (usdMxnRate === null || !Number.isFinite(usdMxnRate) || usdMxnRate <= 0) return null

  return sourceCurrency === 'USD' ? amount * usdMxnRate : amount / usdMxnRate
}

/** Converts monetary totals in a dashboard for display; unit prices remain native. */
export function convertTradingDashboard(
  dashboard: TradingDashboard,
  displayCurrency: TradingCurrency,
  usdMxnRate: number | null,
): TradingDashboard {
  const sourceCurrency = dashboard.currency as TradingCurrency
  const convert = (amount: number) =>
    convertTradingAmount(amount, sourceCurrency, displayCurrency, usdMxnRate)

  const currentValue = convert(dashboard.currentValue)
  const remainingCost = convert(dashboard.remainingCost)
  const projectedProfit = convert(dashboard.projectedProfit)
  const realizedProfit = convert(dashboard.realizedProfit)
  const sixMonthRealizedProfit = convert(dashboard.sixMonthRealizedProfit)

  // If no FX quote has been cached yet, keep every amount consistently native.
  if ([currentValue, remainingCost, projectedProfit, realizedProfit, sixMonthRealizedProfit].some((value) => value === null)) {
    return dashboard
  }

  return {
    ...dashboard,
    currency: displayCurrency,
    currentValue: currentValue!,
    remainingCost: remainingCost!,
    projectedProfit: projectedProfit!,
    realizedProfit: realizedProfit!,
    sixMonthRealizedProfit: sixMonthRealizedProfit!,
    positions: dashboard.positions.map((position) => ({
      ...position,
      currentValue: position.currentValue === null ? null : convert(position.currentValue),
      remainingCost: convert(position.remainingCost)!,
      projectedProfit: position.projectedProfit === null ? null : convert(position.projectedProfit),
    })),
    monthlyRealizedProfit: dashboard.monthlyRealizedProfit.map((month) => ({
      ...month,
      realizedProfit: convert(month.realizedProfit)!,
    })),
    recentPurchases: dashboard.recentPurchases.map((purchase) => ({
      ...purchase,
      purchaseTotalCost: convert(purchase.purchaseTotalCost)!,
    })),
  }
}
