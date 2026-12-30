// @/modules/dashboard/debts/views/debt-dashboard-summary.tsx

import { CircleCheck, CircleDollarSign, Clock3 } from 'lucide-react'

import type { DebtDashboard } from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'
import { formatDashboardMoney } from '@/modules/dashboard/debts/utils/debt-dashboard-formatters'
import { MetricGroup } from '@/shared/components/metric-group.component'

type DebtDashboardSummaryProps = {
  dashboard: DebtDashboard
}

export function DebtDashboardSummary({ dashboard }: DebtDashboardSummaryProps) {
  const items = [
    {
      label: 'Total gastado',
      isAmount: true,
      value: formatDashboardMoney(dashboard.totalExpenses),
      description: 'Suma de todos los movimientos del periodo.',
      icon: CircleDollarSign,
    },
    {
      label: 'Pagado',
      isAmount: true,
      value: formatDashboardMoney(dashboard.totalPaid),
      description: 'Importe de los movimientos marcados como pagados.',
      icon: CircleCheck,
    },
    {
      label: 'Pendiente',
      isAmount: true,
      value: formatDashboardMoney(dashboard.totalPending),
      description: 'Importe que todavía no se ha marcado como pagado.',
      icon: Clock3,
    },
  ]

  return <MetricGroup label="Resumen de gastos" items={items} />
}
