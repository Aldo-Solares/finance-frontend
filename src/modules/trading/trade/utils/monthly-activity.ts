import type { Trade } from '@/modules/trading/trade/schemas/trade.schema'
import type { TradeSale } from '@/modules/trading/trade-sale/schemas/trade-sale.schema'

export type TradingMonth = {
  year: number
  month: number
  purchases: Trade[]
  purchaseTotal: number
  hasSales: boolean
  realizedProfit: number
}

const calendar = new Intl.DateTimeFormat('es-MX', {
  timeZone: 'America/Mexico_City',
  month: 'numeric',
  year: 'numeric',
})

export function getMonthlyActivity(
  trades: Trade[],
  saleHistory: { sale: TradeSale }[],
  now = new Date(),
): TradingMonth[] {
  const parts = calendar.formatToParts(now)
  const year = Number(parts.find(part => part.type === 'year')?.value)
  const month = Number(parts.find(part => part.type === 'month')?.value)
  const months = new Map<string, TradingMonth>()

  for (let offset = 11; offset >= 0; offset--) {
    const date = new Date(Date.UTC(year, month - 1 - offset, 1))
    months.set(date.toISOString().slice(0, 7), {
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      purchases: [],
      purchaseTotal: 0,
      hasSales: false,
      realizedProfit: 0,
    })
  }

  for (const trade of trades) {
    const period = months.get(trade.purchaseDate.slice(0, 7))
    if (!period) continue
    period.purchases.push(trade)
    period.purchaseTotal += trade.purchaseTotalCost
  }

  // A sale can appear on multiple purchases. Use the same unique sales as the Ventas tab.
  for (const { sale } of saleHistory) {
    const period = months.get(sale.saleDate.slice(0, 7))
    if (!period) continue
    period.hasSales = true
    period.realizedProfit += sale.realizedProfit
  }
  return [...months.values()]
}
