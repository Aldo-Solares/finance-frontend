// @/modules/dashboard/debts/charts/debt-dashboard-chart-panel.component.tsx

'use client'

import { CalendarDays, CreditCard, PieChart, ReceiptText, TrendingUp } from 'lucide-react'
import type { ReactNode } from 'react'

import { DashboardChartPanel } from '@/modules/dashboard/shared/dashboard-chart-panel.component'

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
    <DashboardChartPanel
      eyebrow={eyebrow}
      title={title}
      description={description}
      icon={Icon}
      expandedContent={expandedContent}
      fixedHeight={fixedHeight}
    >
      {children}
    </DashboardChartPanel>
  )
}
