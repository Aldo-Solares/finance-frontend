// @/modules/trading/trade/components/trade-position-list.component.tsx

'use client'

import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import Image from 'next/image'
import { ArrowDownRight, ArrowUpRight, ChevronDown, TrendingDown } from 'lucide-react'

import type { Trade } from '@/modules/trading/trade/schemas/trade.schema'
import { convertTradingAmount, type TradingCurrency } from '@/modules/trading/utils/currency-conversion'
import { RecordActionsComponent } from '@/shared/components/record-actions.component'
import { formatDisplayDate, formatDisplayDateTime } from '@/shared/utils/date-format'

type TradePositionListProps = {
  trades: Trade[]
  displayCurrency: TradingCurrency
  usdMxnRate: number | null
  onEdit: (trade: Trade) => void
  onDelete: (trade: Trade) => void
  onSell: (trade: Trade) => void
}

type Position = {
  symbol: string
  trades: Trade[]
  remainingQuantity: number
  remainingCost: number
  currentValue: number | null
  projectedProfit: number | null
  priceUpdatedAt: string | null
  currentPrice: number | null
  imagePath: string | null
  name: string
  currency: TradingCurrency
}

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function formatQuantity(value: number) {
  return new Intl.NumberFormat('es-MX', { maximumFractionDigits: 8 }).format(value)
}

function buildPositions(trades: Trade[]): Position[] {
  const grouped = new Map<string, Trade[]>()

  trades.forEach((trade) => {
    const group = grouped.get(trade.instrumentSymbol) ?? []
    group.push(trade)
    grouped.set(trade.instrumentSymbol, group)
  })

  return [...grouped.values()].map((group) => {
    const first = group[0]
    const hasCompleteQuotes = group.every((trade) => trade.currentValue !== null)
    const hasCompleteProjection = group.every((trade) => trade.projectedProfit !== null)

    return {
      symbol: first.instrumentSymbol,
      trades: [...group].sort((a, b) => a.purchaseDate.localeCompare(b.purchaseDate) || a.tradeId - b.tradeId),
      remainingQuantity: group.reduce((sum, trade) => sum + trade.remainingQuantity, 0),
      remainingCost: group.reduce((sum, trade) => sum + trade.remainingCost, 0),
      currentValue: hasCompleteQuotes
        ? group.reduce((sum, trade) => sum + (trade.currentValue ?? 0), 0)
        : null,
      projectedProfit: hasCompleteProjection
        ? group.reduce((sum, trade) => sum + (trade.projectedProfit ?? 0), 0)
        : null,
      priceUpdatedAt: group.map((trade) => trade.priceUpdatedAt).find(Boolean) ?? null,
      currentPrice: first.currentPrice,
      imagePath: first.imagePath,
      name: first.instrumentName,
      currency: first.currency as TradingCurrency,
    }
  }).sort((a, b) => a.symbol.localeCompare(b.symbol))
}

function PositionMetric({ label, value, emphasis = false, valueClassName = 'text-foreground' }: {
  label: string
  value: string
  emphasis?: boolean
  valueClassName?: string
}) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-medium uppercase tracking-[0.09em] text-text-muted">{label}</p>
      <p className={['mt-1 truncate tabular-nums', emphasis ? 'text-base font-semibold' : 'text-sm font-medium', valueClassName].join(' ')}>
        <PrivateAmount>{value}</PrivateAmount>
      </p>
    </div>
  )
}

export function TradePositionList({ trades, displayCurrency, usdMxnRate, onEdit, onDelete, onSell }: TradePositionListProps) {
  const positions = buildPositions(trades)

  if (positions.length === 0) return null

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Posiciones</h2>
          <p className="mt-1 text-sm text-text-muted">Tus compras se agrupan por instrumento; abre cada una para ver sus lotes.</p>
        </div>
        <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium tabular-nums text-text-muted">
          {positions.length} {positions.length === 1 ? 'instrumento' : 'instrumentos'}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {positions.map((position) => {
          const displayValue = position.currentValue === null ? null : convertTradingAmount(position.currentValue, position.currency, displayCurrency, usdMxnRate)
          const displayCost = convertTradingAmount(position.remainingCost, position.currency, displayCurrency, usdMxnRate)
          const displayProfit = position.projectedProfit === null ? null : convertTradingAmount(position.projectedProfit, position.currency, displayCurrency, usdMxnRate)
          const valueCurrency = displayValue === null ? position.currency : displayCurrency
          const costCurrency = displayCost === null ? position.currency : displayCurrency
          const profitCurrency = displayProfit === null ? position.currency : displayCurrency
          const shownValue = displayValue ?? position.currentValue
          const shownProfit = displayProfit ?? position.projectedProfit
          const isPositive = (position.projectedProfit ?? 0) >= 0
          const representativeTrade = position.trades[0]

          return (
            <article key={position.symbol} className="min-w-0 rounded-2xl border border-border bg-background p-4 sm:p-5">
              <div className="flex flex-wrap items-start gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface text-xs font-bold text-primary">
                    {position.imagePath
                      ? <Image src={position.imagePath} alt={position.name} fill sizes="56px" className="object-contain p-1" />
                      : position.symbol.slice(0, 4)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h3 className="text-lg font-semibold tracking-tight text-foreground">{position.symbol}</h3>
                      <span className="rounded-full border border-border bg-surface px-2 py-0.5 text-[10px] font-medium text-text-muted">
                        {representativeTrade.market === 'US' ? 'USA' : 'México'} · {position.currency}
                      </span>
                    </div>
                    <p className="truncate text-sm text-text-muted">{position.name}</p>
                    <p className="mt-0.5 text-xs text-text-muted">
                      <PrivateAmount>{position.currentPrice === null
                        ? 'Sin cotización disponible'
                        : `Precio ${formatMoney(position.currentPrice, position.currency)}`}</PrivateAmount>
                      {position.priceUpdatedAt ? ` · Actualizado ${formatDisplayDateTime(position.priceUpdatedAt)}` : ''}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSell(representativeTrade)}
                  className="inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border border-primary/25 bg-primary-soft px-3 text-sm font-semibold text-primary transition hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <TrendingDown className="size-4" aria-hidden="true" />
                  Vender
                </button>
              </div>

              {shownProfit !== null && <div className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${isPositive ? 'bg-trading-positive-soft text-trading-positive' : 'bg-trading-negative-soft text-trading-negative'}`}>
                {isPositive ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
                {position.remainingCost > 0 ? `${(100 * (position.projectedProfit ?? 0) / position.remainingCost).toFixed(2)}% proyectado` : 'Resultado proyectado'}
              </div>}

              <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 rounded-xl border border-border/60 bg-surface/60 p-4">
                <PositionMetric label="Acciones disponibles" value={formatQuantity(position.remainingQuantity)} emphasis />
                <PositionMetric label="Costo restante" value={formatMoney(displayCost ?? position.remainingCost, costCurrency)} />
                  <PositionMetric label="Valor actual" value={shownValue === null ? '—' : formatMoney(shownValue, valueCurrency)} />
                <PositionMetric
                  label="Proyección neta"
                    value={shownProfit === null ? 'Sin cotización' : `${shownProfit >= 0 ? '+' : ''}${formatMoney(shownProfit, profitCurrency)}`}
                  emphasis
                    valueClassName={shownProfit === null ? 'text-text-muted' : isPositive ? 'text-trading-positive' : 'text-trading-negative'}
                />
              </div>

              <details className="group mt-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-2 py-2 text-sm text-text-muted transition hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 [&::-webkit-details-marker]:hidden">
                  <span>{position.trades.length} {position.trades.length === 1 ? 'lote de compra' : 'lotes de compra'}</span>
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="mt-1 divide-y divide-border rounded-xl border border-border">
                  {position.trades.map((trade) => {
                    const remainingCost = convertTradingAmount(trade.remainingCost, position.currency, displayCurrency, usdMxnRate)
                    return (
                      <div key={trade.tradeId} className="flex flex-wrap items-center justify-between gap-3 px-3 py-3 sm:px-4">
                        <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
                          <PositionMetric label="Compra" value={formatDisplayDate(trade.purchaseDate)} />
                          <PositionMetric label="Acciones restantes" value={`${formatQuantity(trade.remainingQuantity)} / ${formatQuantity(trade.quantity)}`} />
                          <PositionMetric label="Precio por acción" value={formatMoney(trade.purchasePricePerShare, trade.currency)} />
                          <PositionMetric label="Costo restante" value={formatMoney(remainingCost ?? trade.remainingCost, remainingCost === null ? trade.currency : displayCurrency)} />
                        </div>
                        <RecordActionsComponent
                          editLabel={`Editar compra ${position.symbol}`}
                          deleteLabel={`Eliminar compra ${position.symbol}`}
                          onEdit={() => onEdit(trade)}
                          onDelete={() => onDelete(trade)}
                        />
                      </div>
                    )
                  })}
                </div>
              </details>
            </article>
          )
        })}
      </div>
    </section>
  )
}
