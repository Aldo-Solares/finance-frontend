// @/modules/trading/trade/components/trade-position-list.component.tsx

'use client'

import { formatTradingMoney, formatQuantity } from '@/shared/utils/number-format'
import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import Image from 'next/image'
import { ArrowDownRight, ArrowUpRight, ChevronDown, TrendingDown } from 'lucide-react'

import type { Trade } from '@/modules/trading/trade/schemas/trade.schema'
import { convertTradingAmount, type TradingCurrency } from '@/modules/trading/utils/currency-conversion'
import { RecordActionsComponent } from '@/shared/components/record-actions.component'
import { formatCalendarDate } from '@/shared/utils/date-format'
import { useUserSettings } from '@/modules/user/providers/user-settings-provider'

const portfolioShare = new Intl.NumberFormat('es-MX', { style: 'percent', maximumFractionDigits: 2 })

type TradePositionListProps = {
  trades: Trade[]
  totalCost: number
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
  currentPrice: number | null
  imagePath: string | null
  name: string
  currency: TradingCurrency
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
    <div className="flex min-w-0 flex-col justify-between gap-1.5 bg-surface px-3 py-3 sm:px-4">
      <dt className="text-xs font-medium leading-4 text-text-muted">{label}</dt>
      <dd className={['wrap-anywhere tabular-nums', emphasis ? 'text-base font-semibold' : 'text-sm font-medium', valueClassName].join(' ')}>
        <PrivateAmount>{value}</PrivateAmount>
      </dd>
    </div>
  )
}

export function TradePositionList({ trades, totalCost, displayCurrency, usdMxnRate, onEdit, onDelete, onSell }: TradePositionListProps) {
  const positions = buildPositions(trades)
  const { userSettings } = useUserSettings()

  if (positions.length === 0) return null

  return (
    <section aria-label="Mis acciones">
      <div className="grid items-start gap-4 xl:grid-cols-2">
        {positions.map((position) => {
          const displayProfit = position.projectedProfit === null ? null : convertTradingAmount(position.projectedProfit, position.currency, displayCurrency, usdMxnRate)
          const profitCurrency = displayProfit === null ? position.currency : displayCurrency
          const shownProfit = displayProfit ?? position.projectedProfit
          const isPositive = (position.projectedProfit ?? 0) >= 0
          const representativeTrade = position.trades[0]

          return (
            <article key={position.symbol} className="min-w-0 overflow-hidden rounded-2xl border border-border bg-background p-4 shadow-sm shadow-black/[0.025] sm:p-5">
              <div className="flex flex-wrap items-start gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface text-xs font-bold text-primary">
                    {position.imagePath
                      ? <Image src={position.imagePath} alt={position.name} fill sizes="44px" className="object-contain p-1" />
                      : position.symbol.slice(0, 4)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h3 className="text-lg font-semibold tracking-tight text-foreground">{position.symbol}</h3>
                      {!userSettings.hideAmounts && totalCost > 0 && positions.length > 1 && (
                        <span className="text-xs tabular-nums text-text-muted">
                          {portfolioShare.format(position.remainingCost / totalCost)} de lo invertido
                        </span>
                      )}
                    </div>
                    <p className="truncate text-sm text-text-muted">{position.name}</p>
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

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs text-text-muted">
                  Precio por acción
                  <span className="text-sm font-semibold tabular-nums text-foreground">
                    <PrivateAmount>{position.currentPrice === null ? 'Sin precio disponible' : formatTradingMoney(position.currentPrice, position.currency)}</PrivateAmount>
                  </span>
                </div>
                {!userSettings.hideAmounts && shownProfit !== null && <div className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${isPositive ? 'bg-trading-positive-soft text-trading-positive' : 'bg-trading-negative-soft text-trading-negative'}`}>
                {isPositive ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
                {position.remainingCost > 0 ? `${(100 * (position.projectedProfit ?? 0) / position.remainingCost).toFixed(2)}% estimado` : 'Resultado estimado'}
                </div>}
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-border">
                <PositionMetric label="Acciones que tienes" value={formatQuantity(position.remainingQuantity)} emphasis />
                <PositionMetric label="Lo que pagaste por ellas" value={formatTradingMoney(position.remainingCost, position.currency)} />
                <PositionMetric label="Cuánto valen" emphasis value={position.currentValue === null ? '—' : formatTradingMoney(position.currentValue, position.currency)} />
                <PositionMetric
                  label="Ganancia o pérdida estimada"
                  value={shownProfit === null ? 'Sin precio disponible' : `${shownProfit >= 0 ? '+' : ''}${formatTradingMoney(shownProfit, profitCurrency)}`}
                  emphasis
                  valueClassName={userSettings.hideAmounts || shownProfit === null ? 'text-text-muted' : isPositive ? 'text-trading-positive' : 'text-trading-negative'}
                />
              </dl>

              <details className="group mt-3 border-t border-border pt-2">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg py-2 text-xs font-medium text-text-muted hover:text-foreground focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    Detalle de compras
                    <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs tabular-nums text-primary">{position.trades.length}</span>
                  </span>
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="mt-1 divide-y divide-border">
                  {position.trades.map(trade => (
                    <li key={trade.tradeId} className="py-3 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                        <div>
                          <time dateTime={trade.purchaseDate} className="text-sm font-medium text-foreground">
                            {formatCalendarDate(trade.purchaseDate)}
                          </time>
                          <p className="mt-0.5 text-xs text-text-muted">
                            <PrivateAmount>{formatQuantity(trade.quantity)}</PrivateAmount> {trade.quantity === 1 ? 'acción comprada' : 'acciones compradas'}
                            {trade.remainingQuantity < trade.quantity && (
                              <> · Conservas <PrivateAmount>{formatQuantity(trade.remainingQuantity)}</PrivateAmount></>
                            )}
                          </p>
                        </div>
                        <RecordActionsComponent
                          hideNotes
                          editLabel={'Editar compra ' + position.symbol}
                          deleteLabel={'Eliminar compra ' + position.symbol}
                          onEdit={() => onEdit(trade)}
                          onDelete={() => onDelete(trade)}
                        />
                      </div>
                      <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-3 sm:gap-3">
                        <div className="flex min-w-0 items-baseline justify-between gap-2 sm:block">
                          <dt className="text-text-muted">Precio por acción</dt>
                          <dd className="wrap-anywhere text-right text-sm font-medium tabular-nums sm:mt-1 sm:text-left">
                            <PrivateAmount>{formatTradingMoney(trade.purchasePricePerShare, trade.currency)}</PrivateAmount>
                          </dd>
                        </div>
                        <div className="flex min-w-0 items-baseline justify-between gap-2 sm:block sm:border-l sm:border-border sm:pl-3">
                          <dt className="text-text-muted">Comisión</dt>
                          <dd className="wrap-anywhere text-right text-sm font-medium tabular-nums sm:mt-1 sm:text-left">
                            <PrivateAmount>{formatTradingMoney(trade.purchaseCommission, trade.currency)}</PrivateAmount>
                          </dd>
                        </div>
                        <div className="flex min-w-0 items-baseline justify-between gap-2 border-t border-dashed border-border pt-2 sm:block sm:border-t-0 sm:border-l sm:border-solid sm:pt-0 sm:pl-3">
                          <dt className="font-medium text-foreground">Total pagado</dt>
                          <dd className="wrap-anywhere text-right text-sm font-semibold tabular-nums text-foreground sm:mt-1 sm:text-left">
                            <PrivateAmount>{formatTradingMoney(trade.purchaseTotalCost, trade.currency)}</PrivateAmount>
                          </dd>
                        </div>
                      </dl>
                    </li>
                  ))}
                </ul>
              </details>
            </article>
          )
        })}
      </div>
    </section>
  )
}
