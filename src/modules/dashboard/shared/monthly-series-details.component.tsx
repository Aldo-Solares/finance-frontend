// @/modules/dashboard/shared/monthly-series-details.component.tsx

import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import { formatDashboardMoney } from '@/modules/dashboard/debts/utils/debt-dashboard-formatters'

export type MonthlySeriesPoint = {
  key: string
  label: string
  amount: number
}

type Props = {
  points: MonthlySeriesPoint[]
  accentColor: string
  seriesLabel: string
}

const compactCurrency = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function MonthlySeriesDetails({
  points,
  accentColor,
  seriesLabel,
}: Props) {
  const maxAmount = Math.max(1, ...points.map((point) => point.amount))

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="rounded-2xl border border-border bg-surface/30 p-4 sm:p-5">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              {seriesLabel} por mes
            </h3>
            <p className="mt-0.5 text-xs text-text-muted">
              Comparación de los doce meses
            </p>
          </div>
          <span className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-text-muted">
            {points.length} meses
          </span>
        </div>

        <div className="grid h-48 grid-cols-6 items-end gap-2 sm:h-56 sm:grid-cols-12 sm:gap-3">
          {points.map((point) => {
            const height =
              point.amount > 0
                ? Math.max((point.amount / maxAmount) * 100, 4)
                : 0
            return (
              <div
                key={point.key}
                className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
              >
                <span className="max-w-full truncate text-[9px] font-medium tabular-nums text-text-muted sm:text-[10px]">
                  <PrivateAmount>{point.amount > 0
                    ? compactCurrency.format(point.amount)
                    : '—'}</PrivateAmount>
                </span>
                <div className="flex h-32 w-full items-end rounded-t-lg border-b border-border bg-background/80 px-0.5 sm:px-1">
                  {point.amount > 0 && (
                    <div
                      className="w-full rounded-t-md transition-[height]"
                      style={{
                        height: `${height}%`,
                        backgroundColor: accentColor,
                      }}
                      title={point.label}
                    />
                  )}
                </div>
                <span className="truncate text-[9px] font-medium uppercase text-text-muted sm:text-[10px]">
                  {point.label.split(' ')[0]}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">
            Detalle mensual
          </h3>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {points.map((point) => (
            <div
              key={`detail-${point.key}`}
              className="flex min-w-0 items-center gap-3 rounded-xl border border-border/80 bg-background px-3 py-2.5"
            >
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: accentColor }}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 truncate text-xs text-text-muted">
                {point.label}
              </span>
              <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
                <PrivateAmount>{formatDashboardMoney(point.amount)}</PrivateAmount>
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
