'use client'

import type { ReactNode } from 'react'
import { recordGrid, TradeItem } from '@/modules/trading/trade/components/trade-item'
import type { Trade } from '@/modules/trading/trade/schemas/trade.schema'
import type { TradeSale } from '@/modules/trading/trade-sale/schemas/trade-sale.schema'
import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import { formatCalendarDate } from '@/shared/utils/date-format'
import { formatQuantity, formatTradingMoney } from '@/shared/utils/number-format'

function Records({ children }: { children: ReactNode }) {
  return (
    <section aria-label="Ventas"
      className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
      <div className={recordGrid + ' hidden bg-surface py-3 text-right text-xs font-medium text-text-muted lg:grid'}>
        <span className="text-left">Venta</span>
        <span>Compra por acción</span>
        <span>Venta por acción</span>
        <span>Acciones vendidas</span>
        <span>Ganancia o pérdida</span>
      </div>
      {children}
    </section>
  )
}

type SaleListProps = {
  trades: Trade[]
  sales: { sale: TradeSale; trade: Trade }[]
  onEdit: (trade: Trade, sale: TradeSale) => void
  onDelete: (trade: Trade, sale: TradeSale) => void
}

export function SaleList({ sales, trades, onEdit, onDelete }: SaleListProps) {
  if (!sales.length) return null
  const prices = new Map(trades.map(trade => [trade.tradeId, trade.purchasePricePerShare]))

  return (
    <Records>
      {sales.map(({ sale, trade }) => {
        const purchases = sale.allocations.map(part => ({
          ...part,
          price: prices.get(part.tradeId),
        }))
        // Use the original share prices. The cost basis also includes commissions.
        const quantity = purchases.reduce((sum, part) => sum + part.quantity, 0)
        const purchasePrice = quantity > 0 && purchases.every(part => part.price !== undefined)
          ? purchases.reduce((sum, part) => sum + part.quantity * part.price!, 0) / quantity
          : null
        return (
          <TradeItem
            key={sale.tradeSaleId}
            symbol={sale.instrumentSymbol}
            imagePath={trade.imagePath}
            date={sale.saleDate}
            currency={trade.currency}
            quantity={sale.quantity}
            purchasePrice={purchasePrice}
            salePrice={sale.salePrice}
            averaged={purchases.length > 1}
            profit={sale.realizedProfit}
            breakdown={[
              ['Venta bruta', sale.grossAmount],
              ['Comisión de venta', sale.commission],
              ['Neto recibido', sale.netAmount],
            ]}
            onEdit={() => onEdit(trade, sale)}
            onDelete={() => onDelete(trade, sale)}
          >
            {purchases.length > 0 && (
              <div className="mt-4 border-t border-border pt-3 text-xs text-text-muted">
                <h5 className="mb-1 font-medium text-foreground">Compras de origen</h5>
                {purchases.map(part => (
                  <div key={part.tradeId} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
                    <time dateTime={part.purchaseDate}>{formatCalendarDate(part.purchaseDate)}</time>
                    <span className="tabular-nums">
                      <PrivateAmount>{formatQuantity(part.quantity)}</PrivateAmount> {part.quantity === 1 ? 'acción' : 'acciones'}
                      {' × '}
                      <PrivateAmount>{part.price === undefined ? 'Sin precio' : formatTradingMoney(part.price, trade.currency)}</PrivateAmount>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </TradeItem>
        )
      })}
    </Records>
  )
}
