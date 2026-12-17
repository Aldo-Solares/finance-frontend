// @/app/(protected)/debts/debtors/page.tsx

import { DebtorPageComponent } from '@/modules/debts/debtor/components/debtor-page.component'
import { findAllDebtors } from '@/modules/debts/debtor/services/debtor.service'

export default async function Page() {
  const debtors = await findAllDebtors()
  return <DebtorPageComponent debtors={debtors} />
}
