// @/modules/dashboard/trading/components/trading-dashboard-performance-chart.component.tsx

import Image from 'next/image'
import type { TradingDashboardPosition } from '@/modules/dashboard/trading/schemas/trading-dashboard.schema'
import { TradingDashboardChartPanel } from '@/modules/dashboard/trading/components/trading-dashboard-chart-panel.component'
import {
  dashboardChartColors,
  dashboardChartNeutral,
} from '@/modules/dashboard/shared/dashboard-chart-colors'
import { formatDisplayDateTime } from '@/shared/utils/date-format'

type Props = {
  positions: TradingDashboardPosition[]
  currency: string
}

function money(value: number, currency: string) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function quantity(value: number) {
  return new Intl.NumberFormat('es-MX', { maximumFractionDigits: 6 }).format(
    value,
  )
}

function returnRate(position: TradingDashboardPosition) {
  if (position.projectedProfit === null || position.remainingCost <= 0)
    return null
  return (position.projectedProfit / position.remainingCost) * 100
}

function InstrumentRows({ positions, currency }: Props) {
  const maxValue = Math.max(
    1,
    ...positions.flatMap((item) => [
      item.remainingCost,
      item.currentValue ?? 0,
    ]),
  )
  return (
    <div className="space-y-4">
      {positions.map((position) => {
        const rate = returnRate(position)
        const positive = (position.projectedProfit ?? 0) >= 0
        return (
          <article
            key={position.instrumentId}
            className="rounded-xl border border-border/70 bg-surface/25 p-3.5 sm:p-4"
          >
            <div className="mb-3 flex items-center gap-3">
              <div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface text-[10px] font-semibold text-text-muted">
                {position.imagePath ? (
                  <Image
                    src={position.imagePath}
                    alt=""
                    fill
                    sizes="36px"
                    className="object-contain p-1"
                  />
                ) : (
                  position.symbol.slice(0, 4)
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {position.symbol}
                </p>
                <p className="truncate text-xs text-text-muted">
                  {position.name} · {quantity(position.quantity)} acciones
                </p>
                {position.priceUpdatedAt && (
                  <p className="mt-0.5 text-[10px] text-text-muted">
                    Cotización {formatDisplayDateTime(position.priceUpdatedAt)}
                  </p>
                )}
              </div>
              <div className="shrink-0 text-right">
                <p
                  className={`text-sm font-semibold tabular-nums ${position.projectedProfit === null ? 'text-text-muted' : positive ? 'text-trading-positive' : 'text-trading-negative'}`}
                >
                  {position.projectedProfit === null
                    ? 'Sin cotización'
                    : `${positive ? '+' : '−'}${money(Math.abs(position.projectedProfit), currency)}`}
                </p>
                {rate !== null && (
                  <p
                    className={`text-[11px] tabular-nums ${positive ? 'text-trading-positive' : 'text-trading-negative'}`}
                  >
                    {rate > 0 ? '+' : ''}
                    {rate.toFixed(2)}% neto estimado
                  </p>
                )}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <ValueBar
                label="Costo restante"
                value={position.remainingCost}
                maximum={maxValue}
                color={dashboardChartNeutral}
                currency={currency}
              />
              <ValueBar
                label="Valor actual"
                value={position.currentValue}
                maximum={maxValue}
                color={dashboardChartColors[0]}
                currency={currency}
              />
            </div>
          </article>
        )
      })}
    </div>
  )
}

function ValueBar({
  label,
  value,
  maximum,
  color,
  currency,
}: {
  label: string
  value: number | null
  maximum: number
  color: string
  currency: string
}) {
  const width = value === null ? 0 : Math.min(100, (value / maximum) * 100)
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
        <span className="text-text-muted">{label}</span>
        <span className="font-semibold tabular-nums text-foreground">
          {value === null ? 'Sin cotización' : money(value, currency)}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface">
        <div
          className="h-full rounded-full transition-[width]"
          style={{ width: `${width}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}

function FullDetails({ positions, currency }: Props) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4 text-xs text-text-muted">
        <span className="inline-flex items-center gap-2">
          <span
            className="size-2 rounded-full"
            style={{ backgroundColor: dashboardChartNeutral }}
          />
          Costo restante
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className="size-2 rounded-full"
            style={{ backgroundColor: dashboardChartColors[0] }}
          />
          Valor actual
        </span>
        <span>La proyección neta contempla comisiones estimadas.</span>
      </div>
      <InstrumentRows positions={positions} currency={currency} />
      {positions.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-surface text-left text-[10px] uppercase tracking-wide text-text-muted">
              <tr>
                <th className="px-4 py-3">Instrumento</th>
                <th className="px-4 py-3 text-right">Costo restante</th>
                <th className="px-4 py-3 text-right">Valor actual</th>
                <th className="px-4 py-3 text-right">Proyección neta</th>
                <th className="px-4 py-3 text-right">Rendimiento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {positions.map((item) => {
                const rate = returnRate(item)
                return (
                  <tr key={item.instrumentId}>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {item.symbol}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {money(item.remainingCost, currency)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {item.currentValue === null
                        ? 'Sin cotización'
                        : money(item.currentValue, currency)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right tabular-nums ${item.projectedProfit === null ? 'text-text-muted' : item.projectedProfit >= 0 ? 'text-trading-positive' : 'text-trading-negative'}`}
                    >
                      {item.projectedProfit === null
                        ? '—'
                        : money(item.projectedProfit, currency)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {rate === null
                        ? '—'
                        : `${rate > 0 ? '+' : ''}${rate.toFixed(2)}%`}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export function TradingDashboardPerformanceChart({
  positions,
  currency,
}: Props) {
  const preview = positions.slice(0, 4)
  return (
    <TradingDashboardChartPanel
      title="Rendimiento por instrumento"
      description="Compara costo y valor cotizado; la proyección descuenta comisiones de venta estimadas."
      icon="performance"
      expandedContent={
        <FullDetails positions={positions} currency={currency} />
      }
    >
      {preview.length === 0 ? (
        <p className="py-8 text-center text-sm text-text-muted">
          No hay posiciones abiertas para comparar.
        </p>
      ) : (
        <div className="space-y-3">
          <InstrumentRows positions={preview} currency={currency} />
        </div>
      )}
    </TradingDashboardChartPanel>
  )
}
