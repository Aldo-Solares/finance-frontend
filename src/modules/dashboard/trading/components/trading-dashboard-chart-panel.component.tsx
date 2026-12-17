// @/modules/dashboard/trading/components/trading-dashboard-chart-panel.component.tsx

'use client'

import { LineChart, PieChart } from 'lucide-react'
import type { ReactNode } from 'react'

import { DashboardChartPanel } from '@/modules/dashboard/shared/dashboard-chart-panel.component'

type Props = {
  title: string
  description: string
  icon: 'performance' | 'allocation'
  children: ReactNode
  expandedContent?: ReactNode
}

export function TradingDashboardChartPanel({
  title,
  description,
  icon,
  children,
  expandedContent,
}: Props) {
  const isPerformance = icon === 'performance'
  const Icon = isPerformance ? LineChart : PieChart

  return (
    <DashboardChartPanel
      eyebrow={isPerformance ? 'Rendimiento' : 'Composición'}
      title={title}
      description={description}
      icon={Icon}
      expandedContent={expandedContent}
    >
      {children}
    </DashboardChartPanel>
  )
}
