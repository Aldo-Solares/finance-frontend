// @/modules/dashboard/debts/charts/debt-dashboard-card-breakdown.tsx

import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import Link from 'next/link'
import { CardArtwork } from '@/modules/debts/card/components/card-artwork'
import type { Card } from '@/modules/debts/card/schemas/card.schema'
import { getCardColor } from '@/modules/debts/card/utils/card-color'
import { DebtDashboardChartPanel } from '@/modules/dashboard/debts/charts/debt-dashboard-chart-panel.component'
import type { DebtDashboardCard } from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'
import { formatDashboardMoney } from '@/modules/dashboard/debts/utils/debt-dashboard-formatters'
import { NavigationHint } from '@/shared/components/navigation-hint.component'

type Props = {
  cards: DebtDashboardCard[]
  catalogCards: Card[]
}

function CardDistribution({
  cards,
  catalogCards,
  expanded = false,
}: Props & { expanded?: boolean }) {
  const orderedCards = [...cards].sort(
    (left, right) => right.totalExpenses - left.totalExpenses,
  )
  const visible = expanded ? orderedCards : orderedCards.slice(0, 3)
  const imageByCardId = new Map(
    catalogCards.map((card) => [card.cardId, card.imagePath]),
  )
  const total = cards.reduce(
    (sum, card) => sum + Math.max(card.totalExpenses, 0),
    0,
  )
  const sliceResult = visible.reduce<{ angle: number; slices: string[] }>(
    (result, card) => {
      const nextAngle =
        result.angle +
        (total > 0 ? (Math.max(card.totalExpenses, 0) / total) * 360 : 0)
      return {
        angle: nextAngle,
        slices: [
          ...result.slices,
          `${getCardColor(card.cardId)} ${result.angle}deg ${nextAngle}deg`,
        ],
      }
    },
    { angle: 0, slices: [] },
  )
  const visibleTotal = visible.reduce(
    (sum, card) => sum + Math.max(card.totalExpenses, 0),
    0,
  )
  const slices = [
    ...sliceResult.slices,
    ...(!expanded && total > visibleTotal
      ? [`#d7d4d6 ${sliceResult.angle}deg 360deg`]
      : []),
  ]
  const expandedChartSize =
    cards.length <= 2 ? 'size-72' : cards.length <= 4 ? 'size-64' : 'size-56'

  return (
    <div
      className={
        expanded
          ? 'grid min-h-full grid-cols-1 items-center gap-6 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-8'
          : 'h-full min-h-0 flex flex-col items-center gap-5 sm:grid sm:grid-cols-[10rem_minmax(0,1fr)]'
      }
    >
      {expanded ? (
        <div className="flex min-h-64 items-center justify-center">
          <div
            role="img"
            aria-label={`Distribución entre ${cards.length} tarjetas`}
            className={`relative ${expandedChartSize} shrink-0 rounded-full`}
            style={{
              background: slices.length
                ? `conic-gradient(${slices.join(', ')})`
                : 'var(--border)',
            }}
          >
            <div className="absolute inset-[13%] flex flex-col items-center justify-center rounded-full bg-background px-2 text-center">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                Total gastado
              </span>
              <span className="mt-1 max-w-full truncate text-lg font-semibold tracking-tight text-foreground">
                <PrivateAmount>{formatDashboardMoney(total)}</PrivateAmount>
              </span>
              <span className="mt-1 text-xs text-text-muted">
                {cards.length} tarjetas
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div
          role="img"
          aria-label={`Distribución entre ${cards.length} tarjetas`}
          className="relative size-40 shrink-0 rounded-full"
          style={{
            background: slices.length
              ? `conic-gradient(${slices.join(', ')})`
              : 'var(--border)',
          }}
        >
          <div className="absolute inset-[12%] flex flex-col items-center justify-center rounded-full bg-background px-2 text-center">
            <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Total
            </span>
            <span className="mt-0.5 max-w-full truncate text-sm font-semibold tracking-tight text-foreground">
              <PrivateAmount>{formatDashboardMoney(total)}</PrivateAmount>
            </span>
            <span className="mt-1 text-[10px] text-text-muted">
              {cards.length} tarjetas
            </span>
          </div>
        </div>
      )}

      <ul
        className={`w-full min-w-0 ${expanded ? 'divide-y divide-border' : 'flex h-full min-h-0 flex-col'}`}
      >
        {visible.map((card) => {
          const share =
            total > 0 ? (Math.max(card.totalExpenses, 0) / total) * 100 : 0
          return (
            <li
              key={card.userCardId}
              className={expanded ? 'py-2 first:pt-0 last:pb-0' : 'flex min-h-0 flex-1 items-center border-b border-border/70 last:border-b-0'}
            >
              <Link
                href={`/debts/statement?userCardId=${card.userCardId}`}
                aria-label={`Ver movimientos de ${card.bank} ${card.cardName}`}
                className={
                  expanded
                    ? 'group block rounded-xl px-2 py-2.5 transition-colors hover:bg-primary-soft/25 sm:px-3'
                    : 'group grid h-full w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-primary-soft/35'
                }
              >
                {expanded ? (
                  <span className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3">
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: getCardColor(card.cardId) }}
                        aria-hidden="true"
                      />
                      <CardArtwork
                        bank={card.bank}
                        cardName={card.cardName}
                        imagePath={imageByCardId.get(card.cardId)}
                        size="dashboard-expanded"
                        className="!w-16 shadow-none"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-foreground">
                          {card.bank}
                        </span>
                        <span className="block truncate text-xs text-text-muted">
                          {card.cardName}{card.cardType === 'EXTENSION' ? ` · Extensión${card.titularName ? ` de ${card.titularName}` : ''}` : ''}
                        </span>
                      </span>
                    </span>
                    <span className="flex items-center gap-2 text-right tabular-nums">
                      <span>
                        <span className="block whitespace-nowrap text-sm font-semibold text-foreground">
                          <PrivateAmount>{formatDashboardMoney(card.totalExpenses)}</PrivateAmount>
                        </span>
                        <span className="block text-[11px] text-text-muted">
                          {share.toFixed(1)}% del total
                        </span>
                      </span>
                      <NavigationHint />
                    </span>
                  </span>
                ) : (
                  <>
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: getCardColor(card.cardId) }}
                        aria-hidden="true"
                      />
                      <CardArtwork
                        bank={card.bank}
                        cardName={card.cardName}
                        imagePath={imageByCardId.get(card.cardId)}
                        size="dashboard-compact"
                        className="shadow-none"
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-foreground group-hover:text-primary">
                          {card.cardName}{card.cardType === 'EXTENSION' ? ' · Extensión' : ''}
                        </span>
                        <span className="block truncate text-xs text-text-muted">
                          {card.cardType === 'EXTENSION' && card.titularName ? `De ${card.titularName} · ` : ''}{card.bank}
                        </span>
                      </span>
                    </span>
                    <span className="min-w-28 text-right tabular-nums">
                      <span className="block whitespace-nowrap text-sm font-semibold text-foreground">
                        <PrivateAmount>{formatDashboardMoney(card.totalExpenses)}</PrivateAmount>
                      </span>
                      <span className="block text-[11px] text-text-muted">
                        {share.toFixed(1)}% del total
                      </span>
                    </span>
                    <NavigationHint />
                  </>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function DebtDashboardCardBreakdown({ cards, catalogCards }: Props) {
  const empty = cards.length === 0
  const emptyState = (
    <div className="rounded-xl border border-dashed border-border bg-surface/40 px-4 py-8 text-center">
      <p className="text-sm font-medium text-foreground">
        Todavía no hay gastos para mostrar
      </p>
      <p className="mt-1 text-xs leading-5 text-text-muted">
        Al registrar movimientos, aquí se verá cuánto aporta cada tarjeta al
        total.
      </p>
    </div>
  )

  return (
    <DebtDashboardChartPanel
      eyebrow="Distribución"
      title="Gastos por tarjeta"
      description="Cada segmento representa la proporción del gasto acumulado en esa tarjeta."
      icon="credit-card"
      fixedHeight
      expandedContent={
        empty ? (
          emptyState
        ) : (
          <CardDistribution
            cards={cards}
            catalogCards={catalogCards}
            expanded
          />
        )
      }
    >
      {empty ? (
        emptyState
      ) : (
        <CardDistribution cards={cards} catalogCards={catalogCards} />
      )}
    </DebtDashboardChartPanel>
  )
}
