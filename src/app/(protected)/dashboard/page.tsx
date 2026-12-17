// @/app/(protected)/dashboard/page.tsx

import { DebtDashboardPage } from '@/modules/dashboard/debts/views/debt-dashboard-page'
import type { DebtDashboardFilter } from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'
import { getDebtDashboard } from '@/modules/dashboard/debts/services/debt-dashboard.service'
import { findAllConcepts } from '@/modules/debts/concept/services/concept.service'
import { findAllStatements } from '@/modules/debts/statement/services/statement.service'
import { findStatementNextPayments } from '@/modules/debts/statement/services/statement.service'
import { findAllUserCards } from '@/modules/debts/user-card/services/user-card.service'
import { findAllCards } from '@/modules/debts/card/services/card.service'

type PageProps = {
  searchParams: Promise<{
    year?: string
    month?: string
    userCardId?: string
    categoryId?: string
    debtorId?: string
  }>
}

function parseOptionalNumber(
  value: string | undefined,
) {
  if (!value) {
    return undefined
  }

  const parsed = Number(value)

  return Number.isFinite(parsed)
    ? parsed
    : undefined
}

export default async function Page({
  searchParams,
}: PageProps) {
  const params =
    await searchParams

  const filter: DebtDashboardFilter = {
    year: parseOptionalNumber(
      params.year,
    ),

    month: parseOptionalNumber(
      params.month,
    ),

    userCardId: parseOptionalNumber(
      params.userCardId,
    ),

    categoryId: parseOptionalNumber(
      params.categoryId,
    ),

    debtorId: parseOptionalNumber(params.debtorId),
  }

  const [
    dashboard,
    userCards,
    concepts,
    statements,
    nextPayments,
    cards,
  ] = await Promise.all([
    getDebtDashboard(filter),
    findAllUserCards(),
    findAllConcepts(),
    findAllStatements(),
    findStatementNextPayments(),
    findAllCards(),
  ])

  const visibleUserCardIds = new Set(
    userCards.filter((userCard) => userCard.visible).map((userCard) => userCard.userCardId),
  )

  return (
    <DebtDashboardPage
      dashboard={dashboard}
      filter={filter}
      userCards={userCards.filter((userCard) => userCard.visible)}
      concepts={concepts}
      statements={statements.filter((statement) =>
        visibleUserCardIds.has(statement.userCardId),
      )}
      nextPayments={nextPayments.filter((payment) => visibleUserCardIds.has(payment.userCardId))}
      cards={cards}
    />
  )
}
