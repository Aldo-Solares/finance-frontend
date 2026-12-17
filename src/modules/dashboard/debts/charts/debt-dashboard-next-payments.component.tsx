// @/modules/dashboard/debts/charts/debt-dashboard-next-payments.component.tsx

import { DebtDashboardChartPanel } from '@/modules/dashboard/debts/charts/debt-dashboard-chart-panel.component'
import { StatementNextPayments } from '@/modules/debts/statement/components/statement-next-payments.component'
import type { StatementNextPayment } from '@/modules/debts/statement/schemas/statement.schema'
import type { Card } from '@/modules/debts/card/schemas/card.schema'

type Props = {
  payments: StatementNextPayment[]
  cards: Card[]
}

export function DebtDashboardNextPayments({ payments, cards }: Props) {
  return (
    <DebtDashboardChartPanel
      eyebrow="Próximos vencimientos"
      title="¿Quién debe qué?"
      description="Próximo pago por tarjeta y cuánto corresponde a cada persona."
      icon="calendar"
      fixedHeight
      expandedContent={
        <StatementNextPayments
          payments={payments}
          cards={cards}
          mode="full"
          showHeader={false}
        />
      }
    >
      <StatementNextPayments
        payments={payments}
        cards={cards}
        mode="summary"
        showHeader={false}
      />
    </DebtDashboardChartPanel>
  )
}
