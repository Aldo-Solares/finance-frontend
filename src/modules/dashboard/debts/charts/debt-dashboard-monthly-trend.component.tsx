import { DebtDashboardChartPanel } from './debt-dashboard-chart-panel.component'
import type { DebtDashboardMonth } from '../schemas/debt-dashboard.schema'
import { MonthlyChart } from '../../shared/monthly-chart.component'
import { MonthlySeriesDetails } from '../../shared/monthly-series-details.component'

type Props = {
  months: DebtDashboardMonth[]
}

export function DebtDashboardMonthlyTrend({ months }: Props) {
  const points = months.map(month => ({
    key: `${month.year}-${month.month}`,
    label: new Date(month.year, month.month - 1, 1).toLocaleDateString('es-MX', { month: 'short', year: 'numeric' }),
    amount: month.totalExpenses,
  }))
  const empty = !points.some(point => point.amount > 0)
  const emptyState = <p className="py-10 text-center text-sm text-text-muted">Sin gastos en estos meses.</p>

  return (
    <DebtDashboardChartPanel
      eyebrow={points.length ? points[0].label + " – " + points[points.length - 1].label : "Últimos 12 meses"}
      title="Gasto mensual"
      description="Selecciona un mes para consultar el importe."
      icon="trend"
      expandedContent={empty ? emptyState : (
        <MonthlySeriesDetails points={points} variant="trend" />
      )}
    >
      {empty ? emptyState : <MonthlyChart points={points} variant="trend" />}
    </DebtDashboardChartPanel>
  )
}
