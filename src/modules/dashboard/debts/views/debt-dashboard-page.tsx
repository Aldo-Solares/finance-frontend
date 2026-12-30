// @/modules/dashboard/debts/views/debt-dashboard-page.tsx

import { DebtDashboardFilters } from '@/modules/dashboard/debts/filters/debt-dashboard-filters'
import { DebtDashboardSummary } from '@/modules/dashboard/debts/views/debt-dashboard-summary'
import { DebtDashboardConcentration } from '@/modules/dashboard/debts/charts/debt-dashboard-concentration.component'
import { DebtDashboardMonthlyTrend } from '@/modules/dashboard/debts/charts/debt-dashboard-monthly-trend.component'
import { DebtDashboardMsiProgress } from '@/modules/dashboard/debts/charts/debt-dashboard-msi-progress.component'
import { DebtDashboardMsiForecast } from '@/modules/dashboard/debts/charts/debt-dashboard-msi-forecast.component'
import { DebtDashboardNextPayments } from '@/modules/dashboard/debts/charts/debt-dashboard-next-payments.component'
import { DebtDashboardCardBreakdown } from '@/modules/dashboard/debts/charts/debt-dashboard-card-breakdown'

import type {
  DebtDashboard,
  DebtDashboardFilter,
} from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'

import type { Concept } from '@/modules/debts/concept/schemas/concept.schema'
import type { Statement } from '@/modules/debts/statement/schemas/statement.schema'
import type { Card } from '@/modules/debts/card/schemas/card.schema'
import type { UserCard } from '@/modules/debts/user-card/schemas/user-card.schema'

import { HeroComponent } from '@/shared/components/hero-component'
import { SlidersHorizontal } from 'lucide-react'

type DebtDashboardPageProps = {
  dashboard: DebtDashboard
  filter: DebtDashboardFilter
  userCards: UserCard[]
  concepts: Concept[]
  statements: Statement[]
  cards: Card[]
}

export function DebtDashboardPage({
  dashboard,
  filter,
  userCards,
  concepts,
  statements,
  cards,
}: DebtDashboardPageProps) {
  const hasSelectedPeriod = dashboard.year !== 0 || dashboard.month !== 0
  const activeFilterCount =
    Number(hasSelectedPeriod) +
    [
      filter.userCardId,
      filter.categoryId,
      filter.debtorId,
    ].filter((value) => value !== undefined).length
  return (
    <div className="w-full space-y-6">
      <HeroComponent
        eyebrow="Resumen financiero"
        title="Gastos de tarjetas"
        description="Revisa tus gastos, pagos y distribución por tarjeta y categoría."
        rightContent={{
          type: 'actions',
          info: [
            {
              label: 'Filtros activos',
              value: activeFilterCount,
              icon: SlidersHorizontal,
            },
          ],
        }}
      />

      <DebtDashboardFilters
        year={dashboard.year}
        month={dashboard.month}
        userCards={userCards}
        concepts={concepts}
        statements={statements}
        debtors={dashboard.debtors}
      />

      <DebtDashboardSummary dashboard={dashboard} />

      <div className="grid items-stretch gap-4 xl:grid-cols-2">
        <DebtDashboardMonthlyTrend
          key={`${dashboard.year}-${dashboard.month}`}
          months={dashboard.monthlyExpenses}
        />
        <DebtDashboardNextPayments
          statements={dashboard.statements}
          debtors={dashboard.debtors}
          cards={cards}
        />
        <DebtDashboardMsiProgress purchases={dashboard.msiPurchases} />
        <DebtDashboardMsiForecast purchases={dashboard.msiPurchases} />
        <DebtDashboardCardBreakdown
          cards={dashboard.cards}
          catalogCards={cards}
        />
        <DebtDashboardConcentration categories={dashboard.categories} data={dashboard.cardCategories} />
      </div>
    </div>
  )
}
