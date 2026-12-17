// @/app/(protected)/debts/statement/[statementId]/page.tsx

import { findAllConcepts } from '@/modules/debts/concept/services/concept.service'
import { findAllDebtors } from '@/modules/debts/debtor/services/debtor.service'
import { findAllCards } from '@/modules/debts/card/services/card.service'
import { StatementEntryPage } from '@/modules/debts/statement-entry/components/statement-entry-page'
import { findStatementEntriesByStatementId } from '@/modules/debts/statement-entry/services/statement-entry.service'
import { findStatementById } from '@/modules/debts/statement/services/statement.service'
import { getCurrentUser } from '@/modules/user/services/user.service'
import { USER_ROLE } from '@/modules/user/constants/user.constants'

type StatementEntryRoutePageProps = {
  params: Promise<{
    statementId: string
  }>
  searchParams: Promise<{
    debtorId?: string
  }>
}

export default async function Page({ params, searchParams }: StatementEntryRoutePageProps) {
  const [{ statementId }, query] = await Promise.all([params, searchParams])

  const parsedStatementId = Number(statementId)

  const [statement, entries, concepts, debtors, user, cards] = await Promise.all([
    findStatementById(parsedStatementId),
    findStatementEntriesByStatementId(parsedStatementId),
    findAllConcepts(),
    findAllDebtors(),
    getCurrentUser(),
    findAllCards(),
  ])

  return (
    <StatementEntryPage
      statement={statement}
      cardImagePath={cards.find((card) => card.cardId === statement.cardId)?.imagePath}
      entries={entries}
      concepts={concepts}
      debtorCatalog={debtors}
      initialDebtorId={query.debtorId ? Number(query.debtorId) : undefined}
      canExport={user.role === USER_ROLE.ADMIN}
    />
  )
}
