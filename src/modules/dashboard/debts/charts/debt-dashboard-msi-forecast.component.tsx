// @/modules/dashboard/debts/charts/debt-dashboard-msi-forecast.component.tsx

import { DebtDashboardChartPanel } from '@/modules/dashboard/debts/charts/debt-dashboard-chart-panel.component'
import type { DebtDashboardMsiPurchase } from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'
import { formatDashboardMoney } from '@/modules/dashboard/debts/utils/debt-dashboard-formatters'
import { dashboardChartColors } from '@/modules/dashboard/shared/dashboard-chart-colors'
import { MonthlySeriesDetails } from '@/modules/dashboard/shared/monthly-series-details.component'

type Props = {
  purchases: DebtDashboardMsiPurchase[]
}

type ForecastMonth = {
  year: number
  month: number
  total: number
}

const monthFormatter = new Intl.DateTimeFormat('es-MX', {
  month: 'short',
  timeZone: 'UTC',
})

const compactMoneyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  notation: 'compact',
  maximumFractionDigits: 1,
})

function getMexicoYearMonth() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Mexico_City',
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(new Date())
  const year = Number(parts.find((part) => part.type === 'year')?.value)
  const month = Number(parts.find((part) => part.type === 'month')?.value)
  return { year, month }
}

function buildForecast(purchases: DebtDashboardMsiPurchase[]): ForecastMonth[] {
  const current = getMexicoYearMonth()
  const months = Array.from({ length: 12 }, (_, offset) => {
    const date = new Date(Date.UTC(current.year, current.month - 1 + offset, 1))
    return {
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      total: 0,
    }
  })

  for (const purchase of purchases) {
    const amount = Math.max(purchase.monthlyAmount, 0)
    const installmentsToShow = Math.min(
      purchase.remainingInstallments,
      months.length,
    )
    for (let index = 0; index < installmentsToShow; index += 1) {
      months[index].total += amount
    }
  }

  return months
}

function ForecastContent({ purchases }: Props) {
  const months = buildForecast(purchases)
  const max = Math.max(1, ...months.map((month) => month.total))

  return (
    <div className="flex h-full min-h-0 flex-col justify-center">
      <div className="grid h-48 grid-cols-6 items-end gap-2 sm:grid-cols-12 sm:gap-2.5">
        {months.map((month) => {
          const barHeight =
            month.total > 0 ? Math.max((month.total / max) * 100, 5) : 0
          const label = monthFormatter.format(
            new Date(Date.UTC(month.year, month.month - 1, 1)),
          )

          return (
            <div
              key={`${month.year}-${month.month}`}
              className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
            >
              <span className="max-w-full truncate text-[9px] font-medium tabular-nums text-text-muted sm:text-[10px]">
                {month.total > 0
                  ? compactMoneyFormatter.format(month.total)
                  : '—'}
              </span>
              <div className="flex h-28 w-full items-end rounded-t-md border-b border-border bg-surface/45 px-0.5 sm:px-1">
                {month.total > 0 && (
                  <div
                    className="w-full rounded-t-md bg-primary/75 transition-[height]"
                    style={{ height: `${barHeight}%` }}
                    title={`${label} ${month.year}: ${formatDashboardMoney(month.total)}`}
                    aria-label={`${label} ${month.year}: ${formatDashboardMoney(month.total)}`}
                  />
                )}
              </div>
              <span className="text-[9px] font-medium uppercase text-text-muted sm:text-[10px]">
                {label.replace('.', '')}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function DebtDashboardMsiForecast({ purchases }: Props) {
  const activePurchases = purchases.filter(
    (purchase) =>
      purchase.remainingInstallments > 0 && purchase.monthlyAmount > 0,
  )
  const forecast = buildForecast(activePurchases)

  const emptyState = (
    <p className="rounded-xl border border-dashed border-border bg-surface/40 px-4 py-8 text-center text-sm text-text-muted">
      No hay mensualidades MSI pendientes para proyectar.
    </p>
  )

  return (
    <DebtDashboardChartPanel
      eyebrow="Compromisos futuros"
      title="Proyección mensual de MSI"
      description="Estimación de las mensualidades que siguen en los próximos doce meses."
      icon="installments"
      fixedHeight
      expandedContent={
        activePurchases.length === 0 ? (
          emptyState
        ) : (
          <MonthlySeriesDetails
            points={forecast.map((month) => ({
              key: `${month.year}-${month.month}`,
              label: `${monthFormatter.format(new Date(Date.UTC(month.year, month.month - 1, 1)))} ${month.year}`,
              amount: month.total,
            }))}
            accentColor={dashboardChartColors[0]}
            seriesLabel="MSI estimado"
          />
        )
      }
    >
      {activePurchases.length === 0 ? (
        emptyState
      ) : (
        <ForecastContent purchases={activePurchases} />
      )}
    </DebtDashboardChartPanel>
  )
}
