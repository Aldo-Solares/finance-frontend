import { PrivateAmountTitle, PrivateSvgAmount } from '@/modules/user/components/private-amount.component'
// @/modules/dashboard/debts/charts/debt-dashboard-monthly-trend.component.tsx

import { DebtDashboardChartPanel } from '@/modules/dashboard/debts/charts/debt-dashboard-chart-panel.component'
import type { DebtDashboardMonth } from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'
import { formatDashboardMoney } from '@/modules/dashboard/debts/utils/debt-dashboard-formatters'
import { dashboardChartColors } from '@/modules/dashboard/shared/dashboard-chart-colors'
import { MonthlySeriesDetails } from '@/modules/dashboard/shared/monthly-series-details.component'

type Props = {
  months: DebtDashboardMonth[]
}

const monthName = new Intl.DateTimeFormat('es-MX', { month: 'short' })
const compactMoney = new Intl.NumberFormat('es-MX', {
  notation: 'compact',
  maximumFractionDigits: 0,
})

function periodLabel(period: DebtDashboardMonth) {
  const label = monthName
    .format(new Date(period.year, period.month - 1, 1))
    .replace('.', '')
  return `${label} '${String(period.year).slice(-2)}`
}

function MonthlyExpensesChart({ months }: Props) {
  const width = 800
  const height = 220
  const left = 44
  const right = 12
  const top = 24
  const bottom = 32
  const plotWidth = width - left - right
  const plotHeight = height - top - bottom
  const maxValue = Math.max(1, ...months.map((month) => month.totalExpenses))
  const step = plotWidth / Math.max(months.length - 1, 1)
  const coordinates = months.map((month, index) => ({
    x: months.length === 1 ? left + plotWidth / 2 : left + step * index,
    y: top + plotHeight - (month.totalExpenses / maxValue) * plotHeight,
    month,
  }))
  const linePath = coordinates
    .map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`)
    .join(' ')
  const areaPath = `${linePath} L ${coordinates.at(-1)?.x ?? left} ${top + plotHeight} L ${coordinates[0]?.x ?? left} ${top + plotHeight} Z`
  const ticks = [0, 0.25, 0.5, 0.75, 1]
  const expenseColor = dashboardChartColors[3]

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="block h-auto w-full"
      role="img"
      aria-label="Gasto total por mes durante los últimos doce meses"
    >
      {ticks.map((ratio) => {
        const y = top + plotHeight * (1 - ratio)
        return (
          <g key={ratio}>
            <line
              x1={left}
              x2={width - right}
              y1={y}
              y2={y}
              stroke="var(--color-border)"
              strokeWidth="1"
              strokeDasharray={ratio === 0 ? undefined : '4 5'}
            />
            <PrivateSvgAmount
              x={left - 7}
              y={y + 3}
              textAnchor="end"
              fill="var(--color-text-muted)"
              fontSize="9"
            >
              {compactMoney.format(maxValue * ratio)}
            </PrivateSvgAmount>
          </g>
        )
      })}
      <path d={areaPath} fill={expenseColor} opacity=".12" />
      <path
        d={linePath}
        fill="none"
        stroke={expenseColor}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {coordinates.map(({ x, y, month }) => {
        const labelY = Math.max(12, y - 9)
        return (
          <g key={`${month.year}-${month.month}`}>
            <circle cx={x} cy={y} r="4" fill={expenseColor}>
              <PrivateAmountTitle>{`${periodLabel(month)} · Gastado: ${formatDashboardMoney(month.totalExpenses)}`}</PrivateAmountTitle>
            </circle>
            <PrivateSvgAmount
              x={x}
              y={labelY}
              textAnchor="middle"
              fill="var(--color-foreground)"
              fontSize="8"
            >
              {compactMoney.format(month.totalExpenses)}
            </PrivateSvgAmount>
            <text
              x={x}
              y={height - 10}
              textAnchor="middle"
              fill="var(--color-text-muted)"
              fontSize="9"
            >
              {monthName
                .format(new Date(month.year, month.month - 1, 1))
                .replace('.', '')
                .slice(0, 3)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function DebtDashboardMonthlyTrend({ months }: Props) {
  const emptyState = (
    <p className="rounded-xl border border-dashed border-border bg-surface/40 px-4 py-8 text-center text-sm text-text-muted">
      Aún no hay periodos para mostrar.
    </p>
  )

  return (
    <DebtDashboardChartPanel
      eyebrow="Evolución de gasto"
      title="Gasto mensual"
      description="Consulta cuánto gastaste en cada uno de los últimos doce meses."
      icon="trend"
      fixedHeight
      expandedContent={
        months.length === 0
          ? emptyState
          : (
            <MonthlySeriesDetails
              points={months.map((month) => ({
                key: `${month.year}-${month.month}`,
                label: periodLabel(month),
                amount: month.totalExpenses,
              }))}
              accentColor={dashboardChartColors[3]}
              seriesLabel="Gasto"
            />
          )
      }
    >
      {months.length === 0 ? emptyState : <MonthlyExpensesChart months={months} />}
    </DebtDashboardChartPanel>
  )
}
