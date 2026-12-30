'use client'

import { useState } from 'react'
import { ChartColumn, ShoppingBag } from 'lucide-react'
import { ChartPanel } from '@/shared/components/chart-panel.component'
import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import { formatTradingMoney, formatQuantity } from '@/shared/utils/number-format'
import { formatDisplayDate } from '@/shared/utils/date-format'
import type { TradingMonth } from '@/modules/trading/trade/utils/monthly-activity'

const charts = {
  result: {
    title: 'Resultado mensual',
    description: 'Ganancia o pérdida realizada en ventas, después de comisiones.',
    icon: ChartColumn,
    value: (month: TradingMonth) => month.realizedProfit,
  },
  purchases: {
    title: 'Compras mensuales',
    description: 'Total pagado por las acciones, incluidas las comisiones.',
    icon: ShoppingBag,
    value: (month: TradingMonth) => month.purchaseTotal,
  },
}

type Props = {
  kind: keyof typeof charts
  months: TradingMonth[]
  currency: string
}

const axisNumber = new Intl.NumberFormat('es-MX', { notation: 'compact', maximumSignificantDigits: 3 })
const monthName = new Intl.DateTimeFormat('es-MX', { month: 'short' })
const purchaseColor = 'var(--dashboard-chart-3)'

function label(month: TradingMonth) {
  return monthName.format(new Date(month.year, month.month - 1, 1)).slice(0, 3) + ' ' + month.year
}

function Money({ amount, currency }: { amount: number; currency: string }) {
  return <PrivateAmount>{formatTradingMoney(amount, currency)}</PrivateAmount>
}

function chartScale(values: number[]) {
  const high = Math.max(0, ...values)
  const low = Math.min(0, ...values)
  const target = (high - low || 1) / 4
  const unit = 10 ** Math.floor(Math.log10(target))
  const step = [1, 2, 2.5, 5, 10].map(n => n * unit).find(n => n >= target) ?? unit * 10
  const above = high === low ? 1 : Math.ceil(high / step)
  const below = Math.ceil(-low / step)
  return {
    range: (above + below) * step,
    baseline: below / (above + below) * 100,
    ticks: Array.from({ length: above + below + 1 }, (_, i) => (above - i) * step),
  }
}

type ActivityProps = Props & {
  index: number
  setSelected: (index: number) => void
  expanded?: boolean
}

function Activity({ kind, months, currency, index, setSelected, expanded = false }: ActivityProps) {
  const current = months[index]
  const values = months.map(charts[kind].value)
  const total = values.reduce((sum, value) => sum + value, 0)
  const { range, baseline, ticks } = chartScale(values)

  const color = (amount: number) => {
    if (kind === 'result') return amount < 0 ? 'var(--trading-negative)' : 'var(--trading-positive)'
    return purchaseColor
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2 tabular-nums">
        <div aria-live="polite">
          <p className="text-xs capitalize text-text-muted">{label(current)}</p>
          <p className="mt-1 text-lg font-semibold tracking-tight sm:text-xl">
            <Money amount={values[index]} currency={currency} />
          </p>
        </div>
        <div className="text-right text-xs text-text-muted">
          Total de 12 meses
          <p className="mt-1 text-sm font-medium text-foreground"><Money amount={total} currency={currency} /></p>
        </div>
      </div>
      <div className={`relative flex sm:ml-12 ${expanded ? 'h-60' : 'h-40'}`}>
        <div className="pointer-events-none absolute inset-x-0 top-1 bottom-7 flex flex-col justify-between" aria-hidden>
          {ticks.map(tick => (
            <span key={tick} className={tick === 0 ? 'relative border-t border-text-muted/50' : 'relative border-t border-dashed border-border'}>
              <span className="absolute right-full hidden -translate-y-1/2 pr-2 text-xs whitespace-nowrap text-text-muted sm:block">
                <PrivateAmount>{axisNumber.format(tick)}</PrivateAmount>
              </span>
            </span>
          ))}
        </div>
        {months.map((month, i) => {
          const value = values[i]
          const active = index === i
          return (
            <button
              key={label(month)}
              type="button"
              aria-label={label(month)}
              aria-pressed={active}
              onMouseEnter={() => setSelected(i)}
              onFocus={() => setSelected(i)}
              onClick={() => setSelected(i)}
              className="relative min-w-0 flex-1 cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className={`absolute inset-x-0 top-1 bottom-7 flex justify-center ${active ? '' : 'opacity-65'}`}>
                {value === 0 ? (
                  <span className="absolute size-1.5 translate-y-1/2 rounded-full bg-text-muted" style={{ bottom: baseline + '%' }} />
                ) : (
                  <span
                    className={`absolute w-2/3 max-w-10 ${value < 0 ? 'rounded-b-md' : 'rounded-t-md'}`}
                    style={{
                      bottom: (baseline + Math.min(0, value) / range * 100) + '%',
                      height: Math.abs(value) / range * 100 + '%',
                      backgroundColor: color(value),
                    }}
                  />
                )}
              </span>
              <span className={`absolute inset-x-0 bottom-0 text-[10px] capitalize sm:text-xs ${active ? 'font-bold text-foreground' : 'text-text-muted'}`}>
                {label(month).slice(0, 3)}
              </span>
            </button>
          )
        })}
      </div>
      {expanded && (
        <div className="mt-6 border-t border-border pt-4">
          {kind === 'result' ? (
            <div className="grid gap-2 md:grid-cols-2">
              {months.map((month, i) => (
                <button key={label(month)} type="button" onClick={() => setSelected(i)}
                  className={`rounded-xl border p-3 text-left text-sm ${i === index ? 'border-primary' : 'border-border'}`}>
                  <span className="flex flex-wrap justify-between gap-2 font-medium capitalize">
                    {label(month)} <Money amount={values[i]} currency={currency} />
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <>
              <h3 className="font-semibold">{charts[kind].title} · {label(current)}</h3>
              <p className="mt-1 text-sm text-text-muted">Selecciona un mes en la gráfica para ver sus operaciones.</p>
              {!current.purchases.length && <p className="mt-4 text-sm">Sin operaciones este mes.</p>}
              <ul className="mt-3 divide-y divide-border">
                {current.purchases.map(op => (
                  <li key={op.tradeId} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                    <div>
                      <strong>{op.instrumentSymbol}</strong> · {formatDisplayDate(op.purchaseDate)}
                      <p className="mt-1 text-xs text-text-muted">
                        <PrivateAmount>{formatQuantity(op.quantity)}</PrivateAmount> acciones × <Money amount={op.purchasePricePerShare} currency={currency} />
                      </p>
                    </div>
                    <div className="text-right font-semibold tabular-nums">
                      <Money amount={op.purchaseTotalCost} currency={currency} />
                      <p className="mt-1 text-xs font-normal text-text-muted">Comisión · <Money amount={op.purchaseCommission} currency={currency} /></p>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function TradingActivityChart(props: Props) {
  const [selected, setSelected] = useState<number>()
  const activity = { ...props, index: selected ?? props.months.length - 1, setSelected }
  const chart = charts[props.kind]
  return (
    <ChartPanel
      eyebrow="Últimos 12 meses"
      title={chart.title}
      description={chart.description}
      icon={chart.icon}
      wrapHeader
      expandedContent={<Activity {...activity} expanded />}
    >
      <Activity {...activity} />
    </ChartPanel>
  )
}

export function TradingMonthlySummary({ months, currency }: Pick<Props, 'months' | 'currency'>) {
  const hasSales = months.some(month => month.hasSales)
  const hasPurchases = months.some(month => month.purchases.length > 0)

  return (
    <section aria-label="Resumen mensual" className="space-y-4">
      {(hasSales || hasPurchases) && (
        <div className={hasSales && hasPurchases ? 'grid gap-4 xl:grid-cols-2' : undefined}>
          {hasSales && <TradingActivityChart kind="result" months={months} currency={currency} />}
          {hasPurchases && <TradingActivityChart kind="purchases" months={months} currency={currency} />}
        </div>
      )}
      {(!hasSales || !hasPurchases) && (
        <p role="status" className="rounded-2xl border border-dashed border-border p-5 text-center text-sm text-text-muted">
          Sin {hasPurchases ? 'ventas' : hasSales ? 'compras' : 'operaciones'} en los últimos 12 meses.
        </p>
      )}
    </section>
  )
}
