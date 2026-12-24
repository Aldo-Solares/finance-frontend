// @/modules/dashboard/trading/components/trading-dashboard-allocation-chart.component.tsx

import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import Image from 'next/image'

import { TradingDashboardChartPanel } from '@/modules/dashboard/trading/components/trading-dashboard-chart-panel.component'
import type { TradingDashboardPosition } from '@/modules/dashboard/trading/schemas/trading-dashboard.schema'
import { dashboardChartColors } from '@/modules/dashboard/shared/dashboard-chart-colors'

type Props = {
  positions: TradingDashboardPosition[]
  currency: string
}

function money(value: number, currency: string) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function signedMoney(value: number, currency: string) {
  return `${value > 0 ? '+' : ''}${money(value, currency)}`
}

function AllocationView({
  positions,
  currency,
  expanded = false,
}: Props & { expanded?: boolean }) {
  const holdings = positions
    .filter((position) => position.remainingCost > 0)
    .sort((left, right) => right.remainingCost - left.remainingCost)
  const totalInvested = holdings.reduce(
    (sum, position) => sum + position.remainingCost,
    0,
  )
  const visible = expanded ? holdings : holdings.slice(0, 3)
  const sliceResult = visible.reduce<{ angle: number; slices: string[] }>(
    (result, position, index) => {
      const nextAngle =
        result.angle +
        (totalInvested > 0 ? (position.remainingCost / totalInvested) * 360 : 0)
      return {
        angle: nextAngle,
        slices: [
          ...result.slices,
          `${dashboardChartColors[index % dashboardChartColors.length]} ${result.angle}deg ${nextAngle}deg`,
        ],
      }
    },
    { angle: 0, slices: [] },
  )
  const visibleInvestment = visible.reduce(
    (sum, position) => sum + position.remainingCost,
    0,
  )
  const remainderSlice =
    !expanded && totalInvested > visibleInvestment
      ? [`#d7d4d6 ${sliceResult.angle}deg 360deg`]
      : []

  return (
    <div
      className={`flex flex-col items-center gap-5 ${expanded ? 'sm:grid sm:grid-cols-[14rem_minmax(0,1fr)] sm:items-start' : 'sm:grid sm:grid-cols-[9rem_minmax(0,1fr)]'}`}
    >
      <div
        role="img"
        aria-label={`Distribución de ${holdings.length} instrumentos`}
        className={`${expanded ? 'size-52' : 'size-36'} relative shrink-0 rounded-full`}
        style={{
          background: sliceResult.slices.length
            ? `conic-gradient(${[...sliceResult.slices, ...remainderSlice].join(', ')})`
            : 'var(--border)',
        }}
      >
        <div className="absolute inset-[12%] flex flex-col items-center justify-center rounded-full bg-background px-2 text-center">
          <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-text-muted">
            Invertido
          </span>
          <span className="mt-0.5 max-w-full truncate text-sm font-semibold tracking-tight text-foreground">
            <PrivateAmount>{money(totalInvested, currency)}</PrivateAmount>
          </span>
          <span className="mt-1 text-[10px] text-text-muted">
            {holdings.length}{' '}
            {holdings.length === 1 ? 'instrumento' : 'instrumentos'}
          </span>
        </div>
      </div>

      <ul className="w-full min-w-0 space-y-1">
        {visible.map((position, index) => {
          const color =
            dashboardChartColors[index % dashboardChartColors.length]
          const projection = position.projectedProfit

          return (
            <li
              key={position.instrumentId}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl px-1.5 py-2.5 transition-colors hover:bg-primary-soft/35"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
                <InstrumentArtwork position={position} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-foreground">
                    {position.symbol}
                  </span>
                  <span className="block truncate text-xs text-text-muted">
                    {position.name}
                  </span>
                </span>
              </span>
              <span className="min-w-28 text-right tabular-nums">
                <span className="block whitespace-nowrap text-sm font-semibold text-foreground">
                  <PrivateAmount>{money(position.remainingCost, currency)}</PrivateAmount>{' '}
                </span>
                <span
                  className={`mt-0.5 block whitespace-nowrap text-[11px] font-medium ${
                    projection === null
                      ? 'text-text-muted'
                      : projection >= 0
                        ? 'text-trading-positive'
                        : 'text-trading-negative'
                  }`}
                >
                  <PrivateAmount>{projection === null
                    ? 'Proyección: —'
                    : `Proyección: ${signedMoney(projection, currency)}`}</PrivateAmount>
                </span>
              </span>
            </li>
          )
        })}
        {!expanded && holdings.length > visible.length && (
          <li className="px-2.5 pt-2 text-[11px] text-text-muted">
            + {holdings.length - visible.length} instrumentos · amplía para ver
            todos
          </li>
        )}
        {holdings.some((position) => position.projectedProfit === null) && (
          <li className="px-2.5 pt-2 text-[11px] text-text-muted">
            La proyección solo incluye instrumentos con cotización actual.
          </li>
        )}
      </ul>
    </div>
  )
}

function InstrumentArtwork({
  position,
}: {
  position: TradingDashboardPosition
}) {
  return (
    <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-surface text-[10px] font-semibold text-text-muted">
      {position.imagePath ? (
        <Image
          src={position.imagePath}
          alt=""
          fill
          sizes="36px"
          className="object-contain p-1"
        />
      ) : (
        position.symbol.slice(0, 4)
      )}
    </span>
  )
}

export function TradingDashboardAllocationChart({
  positions,
  currency,
}: Props) {
  const hasHoldings = positions.some((position) => position.remainingCost > 0)
  const emptyState = (
    <div className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/35 px-5 text-center">
      <p className="text-sm font-medium text-foreground">
        Aún no hay posiciones abiertas para mostrar
      </p>
      <p className="mt-1 max-w-sm text-xs leading-5 text-text-muted">
        Cuando registres compras, aquí verás cuánto tienes invertido en cada
        instrumento.
      </p>
    </div>
  )

  return (
    <TradingDashboardChartPanel
      title="Distribución del portafolio"
      description="Participación del costo invertido por instrumento."
      icon="allocation"
      expandedContent={
        hasHoldings ? (
          <AllocationView positions={positions} currency={currency} expanded />
        ) : (
          emptyState
        )
      }
    >
      {hasHoldings ? (
        <AllocationView positions={positions} currency={currency} />
      ) : (
        emptyState
      )}
    </TradingDashboardChartPanel>
  )
}
