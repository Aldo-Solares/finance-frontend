'use client'

import { BriefcaseBusiness, CircleCheck, Layers, ScanLine } from 'lucide-react'
import { MetricGroup } from '@/shared/components/metric-group.component'
import { useUserSettings } from '@/modules/user/providers/user-settings-provider'
import { formatTradingMoney } from '@/shared/utils/number-format'

type Props = {
  currency: string
  projectionCurrency: string
  currentValue: number
  remainingCost: number
  projectedProfit: number
  realizedProfit: number
  hasQuotes: boolean
  hasSales: boolean
  hasPositions: boolean
}

export function PortfolioOverview({
  currency, projectionCurrency, currentValue, remainingCost, projectedProfit,
  realizedProfit, hasQuotes, hasSales, hasPositions,
}: Props) {
  const { userSettings } = useUserSettings()
  const unavailable = hasPositions ? 'Faltan precios para calcular el total' : 'No tienes acciones en este mercado'
  const metrics = [
    { label: 'Cuánto valen tus acciones', icon: BriefcaseBusiness, amount: hasQuotes ? currentValue : null,
      note: hasQuotes ? 'Según el último precio disponible' : unavailable },
    { label: 'Cuánto pagaste', icon: Layers, amount: remainingCost,
      note: hasPositions ? 'Solo por las acciones que aún tienes' : unavailable },
    { label: 'Resultado realizado', icon: CircleCheck, amount: hasSales ? realizedProfit : null,
      note: hasSales ? 'Acciones ya vendidas, después de comisiones.' : 'Sin ventas registradas',
      resultCurrency: currency },
    { label: 'Resultado proyectado', icon: ScanLine, amount: hasQuotes ? projectedProfit : null,
      note: hasQuotes ? 'Estimación para las acciones que aún tienes, con comisiones.' : unavailable,
      resultCurrency: projectionCurrency },
  ]

  return (
    <MetricGroup
      label="Resumen del portafolio"
      items={metrics.map(({ label, icon, amount, note, resultCurrency }) => {
        const sign = resultCurrency && amount !== null && !userSettings.hideAmounts
          ? Math.sign(amount) : 0
        return {
          label,
          icon,
          sign,
          description: note,
          isAmount: true,
          value: amount === null ? null
            : (sign > 0 ? '+' : '') + formatTradingMoney(amount, resultCurrency ?? currency),
        }
      })}
    />
  )
}
