import { DebtDashboardChartPanel } from './debt-dashboard-chart-panel.component'
import type { DebtDashboardMsiPurchase } from '../schemas/debt-dashboard.schema'
import { MonthlyChart } from '../../shared/monthly-chart.component'
import { MonthlySeriesDetails } from '../../shared/monthly-series-details.component'

type Props = {
  purchases: DebtDashboardMsiPurchase[]
}

type ForecastMonth = {
  year: number
  month: number
  total: number
}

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

export function DebtDashboardMsiForecast({ purchases }: Props) {
  const months = buildForecast(purchases)
  const points = months.map(month => ({
    key: `${month.year}-${month.month}`,
    label: new Date(month.year, month.month - 1, 1).toLocaleDateString('es-MX', { month: 'short', year: 'numeric' }),
    amount: month.total,
  }))
  const empty = !points.some(point => point.amount > 0)
  const emptyState = <p className="py-10 text-center text-sm text-text-muted">Sin mensualidades pendientes.</p>

  return (
    <DebtDashboardChartPanel
      eyebrow="Próximos 12 meses"
      title="Proyección de MSI"
      description="Estimación desde el mes actual, sin compras nuevas."
      icon="installments"
      expandedContent={empty ? emptyState : (
        <MonthlySeriesDetails points={points} variant="forecast" />
      )}
    >
      {empty ? emptyState : <MonthlyChart key={points[0]?.key} points={points} variant="forecast" />}
    </DebtDashboardChartPanel>
  )
}
