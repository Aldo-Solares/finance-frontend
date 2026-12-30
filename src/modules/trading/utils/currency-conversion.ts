// @/modules/trading/utils/currency-conversion.ts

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
