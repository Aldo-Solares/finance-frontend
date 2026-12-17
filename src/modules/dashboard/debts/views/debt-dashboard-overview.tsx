// @/modules/dashboard/debts/views/debt-dashboard-overview.tsx

import type { ReactNode } from 'react'

import { DebtDashboardCardBreakdown } from '@/modules/dashboard/debts/charts/debt-dashboard-card-breakdown'
import { DebtDashboardConcentration } from '@/modules/dashboard/debts/charts/debt-dashboard-concentration.component'
import { DebtDashboardSummary } from '@/modules/dashboard/debts/views/debt-dashboard-summary'
import type { DebtDashboard } from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'
import type { Card } from '@/modules/debts/card/schemas/card.schema'
import { getDashboardPeriodLabel } from '@/modules/dashboard/debts/utils/debt-dashboard-formatters'

type DebtDashboardOverviewProps = {
  dashboard: DebtDashboard
  cards: Card[]
  secondaryContent?: ReactNode
}

export function DebtDashboardOverview({
  dashboard,
  cards,
  secondaryContent,
}: DebtDashboardOverviewProps) {
  const periodLabel = getDashboardPeriodLabel(dashboard.year, dashboard.month)

  return (
    <section className="space-y-5">
      <header>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">
          Tu panorama
        </p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Resumen de tus gastos
          </h2>
          <span className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-text-muted">
            {periodLabel}
          </span>
        </div>
      </header>

      <DebtDashboardSummary dashboard={dashboard} />

      <div className="grid items-stretch gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <DebtDashboardCardBreakdown cards={dashboard.cards} catalogCards={cards} />
        {secondaryContent !== undefined ? secondaryContent : (
          <DebtDashboardConcentration categories={dashboard.categories} />
        )}
      </div>
    </section>
  )
}
