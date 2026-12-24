// @/modules/dashboard/trading/components/trading-dashboard-realized-chart.component.tsx
import { PrivateAmountTitle, PrivateAmount, PrivateSvgAmount } from '@/modules/user/components/private-amount.component'

import { ChartNoAxesCombined } from 'lucide-react'

import type { TradingDashboard } from '@/modules/dashboard/trading/schemas/trading-dashboard.schema'
import { dashboardStatusColors } from '@/modules/dashboard/shared/dashboard-chart-colors'

type Props = {
  dashboard: TradingDashboard
}

function money(value: number, currency: string) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function TradingDashboardRealizedChart({ dashboard }: Props) {
  const { monthlyRealizedProfit: months, currency, hasSales, sixMonthRealizedProfit } = dashboard
  const labels = months.map(({ year, month }) => {
    const date = new Date(year, month - 1, 15)
    return new Intl.DateTimeFormat('es-MX', { month: 'short' }).format(date).replace('.', '')
  })
  const max = Math.max(1, ...months.map((month) => Math.abs(month.realizedProfit)))
  const baseY = 70
  const maxBarHeight = 44
  const columnWidth = 102
  const chartWidth = columnWidth * months.length

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm shadow-black/[0.025]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <ChartNoAxesCombined className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground">Ganancia realizada por mes</h2>
            <p className="mt-0.5 text-xs text-text-muted">Resultado neto de las ventas; incluye comisiones de compra y venta.</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-medium uppercase tracking-wide text-text-muted">Neto · últimos 6 meses</p>
          <p className={`mt-0.5 text-sm font-semibold tabular-nums ${sixMonthRealizedProfit >= 0 ? 'text-trading-positive' : 'text-trading-negative'}`}>
            <PrivateAmount>{money(sixMonthRealizedProfit, currency)}</PrivateAmount>
          </p>
        </div>
      </div>

      {!hasSales ? (
        <p className="px-5 py-9 text-center text-xs text-text-muted">Registra una venta para empezar a ver el rendimiento realizado.</p>
      ) : (
        <div className="px-3 pb-4 pt-4 sm:px-5">
          <div className="overflow-x-auto">
            <svg viewBox={`0 0 ${chartWidth} 120`} className="h-48 min-w-[520px] w-full" role="img" aria-label="Ganancia neta realizada por mes durante los últimos seis meses">
              <line x1="8" x2={chartWidth - 8} y1={baseY} y2={baseY} stroke="var(--color-border)" strokeWidth="1" />
              {months.map((month, index) => {
                const x = index * columnWidth + 20
                const value = month.realizedProfit
                const height = Math.max(value === 0 ? 0 : 3, (Math.abs(value) / max) * maxBarHeight)
                const positive = value >= 0
                const y = positive ? baseY - height : baseY
                const color = positive ? dashboardStatusColors.positive : dashboardStatusColors.negative
                return (
                  <g key={`${month.year}-${month.month}`}>
                    <rect x={x} y={y} width="62" height={height} rx="8" fill={color} opacity=".84">
                      <PrivateAmountTitle>{`${labels[index]} ${month.year}: ${money(value, currency)}`}</PrivateAmountTitle>
                    </rect>
                    <PrivateSvgAmount x={x + 31} y={positive ? Math.max(13, y - 6) : y + height + 12} textAnchor="middle" fill="var(--color-text-muted)" fontSize="11">{value === 0 ? '—' : money(value, currency)}</PrivateSvgAmount>
                    <text x={x + 31} y="114" textAnchor="middle" fill="var(--color-text-muted)" fontSize="12">{labels[index]}</text>
                  </g>
                )
              })}
            </svg>
          </div>
          <div className="mt-1 flex justify-center gap-4 text-[10px] text-text-muted">
            <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-sm" style={{ backgroundColor: dashboardStatusColors.positive }} />Ganancia</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-sm" style={{ backgroundColor: dashboardStatusColors.negative }} />Pérdida</span>
          </div>
        </div>
      )}
    </section>
  )
}
