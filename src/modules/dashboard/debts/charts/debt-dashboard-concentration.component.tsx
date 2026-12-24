// @/modules/dashboard/debts/charts/debt-dashboard-concentration.component.tsx

import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import { DebtDashboardChartPanel } from '@/modules/dashboard/debts/charts/debt-dashboard-chart-panel.component'
import type { DebtDashboardConcept } from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'
import {
  debtDashboardChartColors,
  formatDashboardMoney,
} from '@/modules/dashboard/debts/utils/debt-dashboard-formatters'

type Props = { categories: DebtDashboardConcept[] }

function CategoryList({
  categories,
  expanded = false,
}: Props & { expanded?: boolean }) {
  const visible = expanded ? categories : categories.slice(0, 5)
  const total = categories.reduce(
    (sum, category) => sum + category.totalExpenses,
    0,
  )
  let angle = 0
  const slices = visible.map((category, index) => {
    const start = angle
    angle += total ? (category.totalExpenses / total) * 360 : 0
    return `${debtDashboardChartColors[index % debtDashboardChartColors.length]} ${start}deg ${angle}deg`
  })
  const visibleTotal = visible.reduce(
    (sum, category) => sum + category.totalExpenses,
    0,
  )
  if (!expanded && total > visibleTotal)
    slices.push(`#d7d4d6 ${angle}deg 360deg`)

  return (
    <div
      className={`flex flex-col items-center gap-6 ${expanded ? 'sm:flex-row sm:items-start' : 'sm:flex-row'}`}
    >
      <div
        role="img"
        aria-label="Distribución del gasto por categoría"
        className={`${expanded ? 'size-52' : 'size-40'} relative shrink-0 rounded-full`}
        style={{ background: `conic-gradient(${slices.join(', ')})` }}
      >
        <div className="absolute inset-[12%] flex flex-col items-center justify-center rounded-full bg-background text-center">
          <span className="text-[9px] font-semibold uppercase tracking-wide text-text-muted">
            Total
          </span>
          <span className="mt-1 max-w-[8rem] truncate text-sm font-bold tabular-nums text-foreground">
            <PrivateAmount>{formatDashboardMoney(total)}</PrivateAmount>
          </span>
          <span className="mt-1 text-[10px] text-text-muted">
            {categories.length} categorías
          </span>
        </div>
      </div>
      <div className="w-full min-w-0 space-y-3">
        {visible.map((category, index) => (
          <div key={category.categoryId} className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span
                className="size-2.5 shrink-0 rounded-sm"
                style={{
                  backgroundColor:
                    debtDashboardChartColors[
                      index % debtDashboardChartColors.length
                    ],
                }}
              />
              <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
                {category.categoryName}
              </span>
              <span className="text-xs tabular-nums text-text-muted">
                {category.percentage.toFixed(1)}%
              </span>
              <span className="w-24 text-right text-xs font-semibold tabular-nums text-foreground">
                <PrivateAmount>{formatDashboardMoney(category.totalExpenses)}</PrivateAmount>
              </span>
            </div>
            {expanded && (
              <div className="ml-5 h-1.5 overflow-hidden rounded-full bg-surface">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(Math.max(category.percentage, 0), 100)}%`,
                    backgroundColor:
                      debtDashboardChartColors[
                        index % debtDashboardChartColors.length
                      ],
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export function DebtDashboardConcentration({ categories }: Props) {
  const empty =
    categories.length === 0 ||
    categories.every((category) => category.totalExpenses <= 0)
  const emptyState = (
    <p className="rounded-xl border border-dashed border-border bg-surface/40 px-4 py-8 text-center text-sm text-text-muted">
      Sin gastos para comparar.
    </p>
  )

  return (
    <DebtDashboardChartPanel
      eyebrow="En qué se concentra"
      title="Gastos por categoría"
      description="Identifica qué categorías representan la mayor parte del gasto del periodo."
      icon="pie"
      expandedContent={
        empty ? emptyState : <CategoryList categories={categories} expanded />
      }
    >
      <div>{empty ? emptyState : <CategoryList categories={categories} />}</div>
    </DebtDashboardChartPanel>
  )
}
