'use client'

import Image from 'next/image'
import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import type { TradingDashboardPosition } from '@/modules/dashboard/trading/schemas/trading-dashboard.schema'
import { TradingDashboardChartPanel } from './trading-dashboard-chart-panel.component'

type Props = { positions: TradingDashboardPosition[]; currency: string }

function money(value: number, currency: string) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value)
}

function PerformanceRows({ positions, currency, expanded = false }: Props & { expanded?: boolean }) {
  const sorted = [...positions].sort((a, b) => (b.projectedProfit ?? -Infinity) - (a.projectedProfit ?? -Infinity))
  const visible = expanded ? sorted : sorted.slice(0, 3)
  const maxRate = Math.max(1, ...sorted.map(p => p.projectedProfit === null || !p.remainingCost ? 0 : Math.abs(p.projectedProfit / p.remainingCost * 100)))
  if (!sorted.length) return <p className="py-12 text-center text-sm text-text-muted">No hay posiciones abiertas para comparar.</p>
  return (
    <div className="space-y-4">
      {visible.map(position => {
        const profit = position.projectedProfit
        const rate = profit === null || position.remainingCost <= 0 ? null : profit / position.remainingCost * 100
        const positive = (rate ?? 0) >= 0
        const width = rate === null ? 0 : Math.abs(rate) / maxRate * 50
        return (
          <article key={position.instrumentId} className="space-y-2.5">
            <div className="flex items-center gap-3">
              <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface text-xs font-semibold">
                {position.imagePath ? <Image src={position.imagePath} alt="" fill sizes="40px" className="object-contain p-1" /> : position.symbol.slice(0, 4)}
              </span>
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{position.symbol}</p><p className="truncate text-xs text-text-muted">{position.name}</p></div>
              <div className="text-right">
                <p className={`text-sm font-semibold tabular-nums ${rate === null ? 'text-text-muted' : positive ? 'text-trading-positive' : 'text-trading-negative'}`}>{rate === null ? '—' : `${rate > 0 ? '+' : ''}${rate.toFixed(2)}%`}</p>
                {expanded && <p className="text-xs text-text-muted"><PrivateAmount>{profit === null ? 'Sin cotización' : money(profit, currency)}</PrivateAmount></p>}
              </div>
            </div>
            <div className="relative h-3 overflow-hidden rounded-full bg-surface">
              <span className="absolute inset-y-0 left-1/2 w-px bg-border" />
              {rate !== null && <span className={`absolute inset-y-0.5 rounded-full ${positive ? 'bg-trading-positive' : 'bg-trading-negative'}`} style={{ width: `${width}%`, ...(positive ? { left: '50%' } : { right: '50%' }) }} />}
            </div>
            {expanded && <div className="flex flex-wrap justify-between gap-2 text-xs text-text-muted"><span>Costo <PrivateAmount>{money(position.remainingCost, currency)}</PrivateAmount></span><span>Valor actual <PrivateAmount>{position.currentValue === null ? 'Sin cotización' : money(position.currentValue, currency)}</PrivateAmount></span></div>}
          </article>
        )
      })}
      {!expanded && sorted.length > visible.length && <p className="text-xs text-text-muted">+{sorted.length - visible.length} instrumentos en la vista ampliada</p>}
    </div>
  )
}

export function TradingDashboardPerformanceChart(props: Props) {
  return <TradingDashboardChartPanel title="Rendimiento por instrumento" description="Resultado neto proyectado respecto al costo restante." icon="performance" expandedContent={<PerformanceRows {...props} expanded />}>
    <PerformanceRows {...props} />
  </TradingDashboardChartPanel>
}
