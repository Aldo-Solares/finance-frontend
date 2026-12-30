import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import { formatMoney } from '@/shared/utils/number-format'
import type { DebtDashboardCardCategory, DebtDashboardConcept } from '../schemas/debt-dashboard.schema'
import { DebtDashboardChartPanel } from './debt-dashboard-chart-panel.component'
import { CardCategoryBreakdown } from './debt-dashboard-card-categories.component'

type Props = { categories: DebtDashboardConcept[]; data?: DebtDashboardCardCategory[] }

function CategoryList({ categories }: Props) {
  return (
    <div className="space-y-5">
      {categories.map(category => (
        <div key={category.categoryId}>
          <div className="mb-2 flex flex-wrap items-baseline gap-x-2 text-sm">
            <span className="min-w-0 flex-1 wrap-anywhere font-medium">{category.categoryName}</span>
            <span className="text-xs tabular-nums text-text-muted">{category.percentage.toFixed(1)}%</span>
            <span className="font-semibold tabular-nums"><PrivateAmount>{formatMoney(category.totalExpenses)}</PrivateAmount></span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface">
            <div className="h-full rounded-full bg-primary/80" style={{ width: Math.min(100, Math.max(0, category.percentage)) + '%' }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function DebtDashboardConcentration({ categories, data }: Props) {
  const sorted = [...categories].sort((a, b) => b.totalExpenses - a.totalExpenses)
  const empty = !sorted.some(category => category.totalExpenses > 0)
  const emptyState = <p className="text-sm text-text-muted">Sin gastos para comparar.</p>
  return (
    <DebtDashboardChartPanel
      eyebrow="Distribución"
      title="Gastos por categoría"
      description="Porcentaje del gasto del periodo."
      icon="pie"
      expandedContent={empty ? emptyState : (
        <>
          <CategoryList categories={sorted} />
          {!!data?.length && (
            <>
              <h3 className="mt-8 mb-4 font-semibold">Categorías por tarjeta</h3>
              <CardCategoryBreakdown data={data} />
            </>
          )}
        </>
      )}
    >
      {empty ? emptyState : <CategoryList categories={sorted.slice(0, 5)} />}
    </DebtDashboardChartPanel>
  )
}
