// @/modules/dashboard/debts/views/debt-dashboard-overview.tsx

import { DebtDashboardCardBreakdown } from '@/modules/dashboard/debts/charts/debt-dashboard-card-breakdown'
import { DebtDashboardConcentration } from '@/modules/dashboard/debts/charts/debt-dashboard-concentration.component'
import { DebtDashboardSummary } from '@/modules/dashboard/debts/views/debt-dashboard-summary'
import type { DebtDashboard } from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'
import type { Card } from '@/modules/debts/card/schemas/card.schema'

type DebtDashboardOverviewProps = {
  dashboard: DebtDashboard
  cards: Card[]
}

export function DebtDashboardOverview({
  dashboard,
  cards,
}: DebtDashboardOverviewProps) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold tracking-tight text-foreground">Resumen de gastos</h2>
      <DebtDashboardSummary dashboard={dashboard} />

      <div className="grid items-stretch gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <DebtDashboardCardBreakdown cards={dashboard.cards} catalogCards={cards} />
        <DebtDashboardConcentration categories={dashboard.categories} data={dashboard.cardCategories} />
      </div>
    </section>
  )
}
