// @/modules/dashboard/debts/charts/debt-dashboard-chart-panel.component.tsx

'use client'

import { CalendarDays, CreditCard, PieChart, ReceiptText, TrendingUp } from 'lucide-react'
import type { ReactNode } from 'react'

import { ChartPanel } from '@/shared/components/chart-panel.component'

type Props = {
  eyebrow: string
  title: string
  description: string
  icon: 'calendar' | 'credit-card' | 'installments' | 'pie' | 'trend'
  children: ReactNode
  expandedContent?: ReactNode
  fixedHeight?: boolean
}

export function DebtDashboardChartPanel({
  eyebrow,
  title,
  description,
  icon,
  children,
  expandedContent,
  fixedHeight = false,
}: Props) {
  const Icon = {
    calendar: CalendarDays,
    'credit-card': CreditCard,
    installments: ReceiptText,
    pie: PieChart,
    trend: TrendingUp,
  }[icon]

  return (
    <ChartPanel
      eyebrow={eyebrow}
      title={title}
      description={description}
      wrapHeader
      icon={Icon}
      expandedContent={expandedContent ?? children}
      fixedHeight={fixedHeight}
    >
      {fixedHeight ? <div className="h-full overflow-y-auto">{children}</div> : children}
    </ChartPanel>
  )
}
