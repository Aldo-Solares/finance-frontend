'use client'

import { useState } from 'react'
import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import { formatMoney, formatCompactMoney } from '@/shared/utils/number-format'

export type MonthlySeriesPoint = { key: string; label: string; amount: number }

export type MonthlyChartProps = {
  points: MonthlySeriesPoint[]
  variant: 'trend' | 'forecast'
}

function monthlyScale(max: number) {
  const target = max / 5
  const unit = 10 ** Math.floor(Math.log10(target))
  const step = [1, 2, 2.5, 5, 10].map(n => n * unit).find(n => n >= target) ?? unit * 10
  const intervals = Math.ceil(max / step)
  return { intervals, step }
}

export function MonthlyChart({ points, variant }: MonthlyChartProps) {
  const [selection, setSelection] = useState<string>()
  const trend = variant === 'trend'
  const accent = trend ? 'var(--dashboard-chart-4)' : 'var(--dashboard-forecast)'
  const max = Math.max(...points.map(point => point.amount))
  // History ends at the filtered month. The forecast starts in the current month.
  const initialIndex = trend ? points.length - 1 : 0
  const selected = points.findIndex(point => point.key === selection)
  const index = selected >= 0 ? selected : initialIndex
  const current = points[index]
  if (!current || max <= 0) {
    return <p className="py-10 text-center text-sm text-text-muted">Sin importes para este periodo.</p>
  }

  const { intervals, step } = trend ? monthlyScale(max) : { intervals: 4, step: max / 4 }
  const ceiling = intervals * step
  const ratio = (amount: number) => 100 * amount / ceiling
  const path = points.map(({ amount }, i) =>
    `${i ? 'L' : 'M'} ${i + 0.5} ${100 - ratio(amount)}`).join(' ')
  const decrease = !trend && index > 0 ? points[index - 1].amount - current.amount : 0
  return (
    <div className="flex flex-col gap-3">
      <div aria-live="polite" className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium capitalize text-text-muted">{current.label}</p>
          <p className="text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
            <PrivateAmount>{formatMoney(current.amount)}</PrivateAmount>
          </p>
        </div>
        {trend && current.amount === max && (
          <span className="rounded-lg px-3 py-1.5 text-xs font-medium text-foreground" style={{ backgroundColor: `color-mix(in srgb, ${accent} 15%, transparent)` }}>Mayor gasto</span>
        )}
        {decrease > 0 && (
          <span className="rounded-lg px-3 py-1.5 text-xs font-medium text-foreground" style={{ backgroundColor: `color-mix(in srgb, ${accent} 15%, transparent)` }}>
            <PrivateAmount>{formatMoney(decrease)}</PrivateAmount> menos que el mes anterior
          </span>
        )}
      </div>
      <div style={{ color: accent }} className={`relative flex sm:ml-16 ${trend ? 'h-36 sm:h-40' : 'h-44 sm:h-52'}`}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-2 bottom-8 flex flex-col justify-between">
          {Array.from({ length: intervals + 1 }, (_, tick) => <div key={tick} className="relative border-t border-dashed border-border">
            <span className="absolute right-full hidden -translate-y-1/2 pr-3 text-xs whitespace-nowrap text-text-muted sm:block">
              <PrivateAmount>{trend && step < 1
                ? formatMoney(step * (intervals - tick))
                : formatCompactMoney(step * (intervals - tick))}</PrivateAmount>
            </span>
          </div>)}
          {trend && (
            <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${points.length} 100`} preserveAspectRatio="none">
              <path d={`${path} L ${points.length - 0.5} 100 L 0.5 100 Z`} fill="currentColor" opacity=".09" />
              <path d={path} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </svg>
          )}
        </div>
        {points.map((point, i) => (
          <button
            key={point.key}
            type="button"
            aria-label={point.label}
            aria-pressed={index === i}
            onFocus={() => setSelection(point.key)}
            onMouseEnter={() => setSelection(point.key)}
            onClick={() => setSelection(point.key)}
            className="relative min-w-0 flex-1 cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-current"
          >
            <span className="absolute inset-x-0 top-2 bottom-8 flex items-end justify-center">
              {trend ? (
                <span
                  style={{ bottom: ratio(point.amount) + '%' }}
                  className={`absolute translate-y-1/2 rounded-full border-2 border-current ${index === i ? 'size-3.5 bg-current ring-4 ring-current/15' : 'size-2.5 bg-background'}`}
                />
              ) : (
                <span style={{ height: ratio(point.amount) + '%' }}
                  className={`w-2/3 max-w-10 rounded-t-md ${index === i ? 'bg-current' : 'bg-current opacity-70'}`} />
              )}
            </span>
            <span className={`absolute inset-x-0 bottom-0 text-center text-[10px] capitalize min-[370px]:text-[11px] sm:text-xs ${index === i ? 'font-bold text-foreground' : 'text-text-muted'}`}>
              {point.label.slice(0, 3)}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
