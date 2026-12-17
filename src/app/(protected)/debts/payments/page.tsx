// @/app/(protected)/debts/payments/page.tsx

import { HandCoins, UsersRound } from 'lucide-react'

import { StatementNextPayments } from '@/modules/debts/statement/components/statement-next-payments.component'
import { findAllCards } from '@/modules/debts/card/services/card.service'
import { findStatementNextPayments } from '@/modules/debts/statement/services/statement.service'
import { HeroComponent } from '@/shared/components/hero-component'

export default async function Page() {
  const [payments, cards] = await Promise.all([
    findStatementNextPayments(),
    findAllCards(),
  ])

  return (
    <section className="w-full space-y-7 sm:space-y-9">
      <HeroComponent
        eyebrow="Deudas · Seguimiento"
        title="Quién debe qué"
        description="Consulta el siguiente vencimiento de cada tarjeta y liquida los movimientos pendientes por persona."
        rightContent={{
          type: 'actions',
          items: [
            { label: 'Estados de cuenta', icon: HandCoins, variant: 'primary', href: '/debts/statement' },
            { label: 'Administrar deudores', icon: UsersRound, variant: 'secondary', href: '/debts/debtors' },
          ],
        }}
      />
      <StatementNextPayments payments={payments} cards={cards} />
    </section>
  )
}
