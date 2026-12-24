'use client'

import { BriefcaseBusiness, CircleCheck, Coins, TrendingUp } from 'lucide-react'
import { DashboardMetricCard } from '@/modules/dashboard/shared/dashboard-metric-card'

function money(value: number, currency: string) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value)
}

export function PortfolioOverview({ currency, currentValue, remainingCost, projectedProfit, realizedProfit, hasQuotes = true, hasSales = true }: {
  currency: string
  currentValue: number
  remainingCost: number
  projectedProfit: number
  realizedProfit: number
  hasQuotes?: boolean
  hasSales?: boolean
}) {
  return (
    <section aria-label="Resumen del portafolio" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <DashboardMetricCard icon={BriefcaseBusiness} label="Valor del portafolio"
        value={hasQuotes ? money(currentValue, currency) : '—'}
        description={hasQuotes ? 'Valor actual de las posiciones.' : 'Faltan cotizaciones para calcular el total.'} />
      <DashboardMetricCard icon={Coins} label="Costo restante" value={money(remainingCost, currency)}
        description="Capital de las acciones que conservas." />
      <DashboardMetricCard icon={TrendingUp} label="Resultado proyectado"
        value={hasQuotes ? money(projectedProfit, currency) : '—'}
        description="Estimación neta si vendieras las posiciones." />
      <DashboardMetricCard icon={CircleCheck} label="Resultado realizado"
        value={hasSales ? money(realizedProfit, currency) : '—'}
        description="Resultado neto de las ventas registradas." />
    </section>
  )
}
