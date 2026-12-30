import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import { formatMoney } from '@/shared/utils/number-format'
import { MonthlyChart, type MonthlyChartProps } from './monthly-chart.component'

export function MonthlySeriesDetails({ points, variant }: MonthlyChartProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface/30 p-3 sm:p-5">
        <MonthlyChart points={points} variant={variant} />
      </div>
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
                className="size-2 shrink-0 rounded-full bg-primary"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 truncate text-xs text-text-muted">
                {point.label}
              </span>
              <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
                <PrivateAmount>{formatMoney(point.amount)}</PrivateAmount>
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
