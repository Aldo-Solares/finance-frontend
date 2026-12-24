// @/modules/dashboard/debts/charts/debt-dashboard-card-categories.component.tsx

import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import { DebtDashboardChartPanel } from '@/modules/dashboard/debts/charts/debt-dashboard-chart-panel.component'
import type { DebtDashboardCardCategory } from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'
import { CardArtwork } from '@/modules/debts/card/components/card-artwork'
import {
  debtDashboardChartColors,
  formatDashboardMoney,
} from '@/modules/dashboard/debts/utils/debt-dashboard-formatters'

type Props = { data: DebtDashboardCardCategory[] }

type Category = { id: number; name: string; total: number }
type CardGroup = {
  id: number
  bank: string
  name: string
  cardType: 'PRIMARY' | 'EXTENSION'
  titularName: string | null
  imagePath: string | null
  total: number
  amounts: Map<number, number>
}

function CardCategoryBreakdown({
  data,
  expanded = false,
}: Props & { expanded?: boolean }) {
  const categoriesById = new Map<number, Category>()
  const cardsById = new Map<number, CardGroup>()

  for (const item of data) {
    const category = categoriesById.get(item.categoryId) ?? {
      id: item.categoryId,
      name: item.categoryName,
      total: 0,
    }
    categoriesById.set(item.categoryId, {
      ...category,
      total: category.total + item.totalExpenses,
    })

    const card = cardsById.get(item.userCardId) ?? {
      id: item.userCardId,
      bank: item.bank,
      name: item.cardName,
      cardType: item.cardType,
      titularName: item.titularName,
      imagePath: item.imagePath,
      total: 0,
      amounts: new Map<number, number>(),
    }
    const amounts = new Map(card.amounts)
    amounts.set(
      item.categoryId,
      (amounts.get(item.categoryId) ?? 0) + item.totalExpenses,
    )
    cardsById.set(item.userCardId, {
      ...card,
      total: card.total + item.totalExpenses,
      amounts,
    })
  }

  const categories = [...categoriesById.values()].sort(
    (a, b) => b.total - a.total,
  )
  const cards = [...cardsById.values()].sort((a, b) => b.total - a.total)
  const categoryIndexById = new Map(
    categories.map((category, index) => [category.id, index]),
  )
  const visibleCards = expanded ? cards : cards.slice(0, 3)
  const categoryColor = (index: number) =>
    debtDashboardChartColors[index % debtDashboardChartColors.length]

  return (
    <div className={expanded ? 'space-y-4' : 'flex h-full flex-col'}>
      <div className={expanded ? 'space-y-3' : 'flex flex-1 flex-col justify-evenly'}>
        {visibleCards.map((card) => {
          const cardCategories = [...card.amounts.entries()]
            .map(([categoryId, amount]) => ({
              category: categoriesById.get(categoryId)!,
              amount,
            }))
            .sort((a, b) => b.amount - a.amount)
          const compactCategoryLimit =
            cards.length === 1
              ? cardCategories.length
              : cards.length === 2
                ? 3
                : 2
          const visibleCategories = expanded
            ? cardCategories
            : cardCategories.slice(0, compactCategoryLimit)
          const otherAmount = cardCategories
            .slice(visibleCategories.length)
            .reduce((sum, item) => sum + item.amount, 0)

          return (
            <article
              key={card.id}
              className={
                expanded
                  ? 'grid grid-cols-1 items-center gap-5 rounded-2xl border border-border bg-surface/45 p-4 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-6 sm:p-5'
                  : 'grid flex-1 grid-cols-1 items-center gap-2 border-b border-border/70 py-2 last:border-b-0 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] sm:gap-3'
              }
            >
              <div className="flex min-w-0 items-center gap-2">
                <CardArtwork
                  bank={card.bank}
                  cardName={card.name}
                  imagePath={card.imagePath}
                  size={expanded ? 'dashboard-expanded' : 'dashboard-compact'}
                  className="shadow-none"
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={`${expanded ? 'text-base' : 'text-xs'} truncate font-semibold text-foreground`}
                    title={card.name}
                  >
                    {card.name}
                  </p>
                  {card.cardType === 'EXTENSION' && (
                    <p className="truncate text-[10px] font-medium text-primary">
                      Extensión{card.titularName ? ` · titular ${card.titularName}` : ''}
                    </p>
                  )}
                  <p
                    className={`${expanded ? 'text-sm' : 'text-[11px]'} truncate text-text-muted`}
                    title={card.bank}
                  >
                    {card.bank}
                  </p>
                  <p className={`${expanded ? 'mt-2 text-lg' : 'mt-0.5 text-xs'} font-semibold tabular-nums text-foreground`}>
                    <PrivateAmount>{formatDashboardMoney(card.total)}</PrivateAmount>
                  </p>
                </div>
              </div>

              <div className={expanded ? 'space-y-2' : cards.length === 1 ? 'grid gap-x-4 gap-y-1 sm:grid-cols-2' : 'space-y-0.5'}>
                {expanded && (
                  <div className="mb-1 grid grid-cols-[minmax(0,1fr)_4rem_6rem] gap-3 px-3 text-[10px] font-semibold uppercase tracking-wide text-text-muted">
                    <span>Categoría</span>
                    <span className="text-right">Parte</span>
                    <span className="text-right">Importe</span>
                  </div>
                )}
                {visibleCategories.map(({ category, amount }) => {
                  const index = categoryIndexById.get(category.id) ?? 0
                  return (
                    <div
                      key={category.id}
                      className={`${expanded ? 'rounded-xl border border-border/70 bg-background px-3 py-2.5 text-sm' : 'text-[11px] leading-5'} flex min-w-0 items-center gap-2`}
                    >
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: categoryColor(index) }}
                      />
                      <span
                        className="min-w-0 flex-1 truncate text-text-muted"
                        title={category.name}
                      >
                        {category.name}
                      </span>
                      <span className={`${expanded ? 'w-16 text-right' : ''} shrink-0 tabular-nums text-text-muted`}>
                        {card.total > 0
                          ? ((amount / card.total) * 100).toFixed(1)
                          : '0.0'}
                        %
                      </span>
                      <span className={`${expanded ? 'w-24 text-sm' : 'w-20'} shrink-0 text-right font-medium tabular-nums text-foreground`}>
                        <PrivateAmount>{formatDashboardMoney(amount)}</PrivateAmount>
                      </span>
                    </div>
                  )
                })}
                {otherAmount > 0 && (
                  <div className={`${expanded ? 'rounded-xl border border-border/70 bg-background px-3 py-2.5 text-sm' : 'text-[11px] leading-5'} flex min-w-0 items-center gap-2`}>
                    <span className="size-2 shrink-0 rounded-full bg-slate-400" />
                    <span className="min-w-0 flex-1 truncate text-text-muted">
                      Otras categorías
                    </span>
                    <span className={`${expanded ? 'w-16 text-right' : ''} shrink-0 tabular-nums text-text-muted`}>
                      {((otherAmount / card.total) * 100).toFixed(1)}%
                    </span>
                    <span className={`${expanded ? 'w-24 text-sm' : 'w-20'} shrink-0 text-right font-medium tabular-nums text-foreground`}>
                      <PrivateAmount>{formatDashboardMoney(otherAmount)}</PrivateAmount>
                    </span>
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

export function DebtDashboardCardCategories({ data }: Props) {
  const empty =
    data.length === 0 || data.every((item) => item.totalExpenses <= 0)
  const emptyState = (
    <p className="rounded-xl border border-dashed border-border bg-surface/40 px-4 py-8 text-center text-sm text-text-muted">
      Sin gastos por tarjeta para comparar.
    </p>
  )

  return (
    <DebtDashboardChartPanel
      eyebrow="Distribución"
      title="Categorías por tarjeta"
      description="Importe y proporción del gasto en cada tarjeta."
      icon="credit-card"
      fixedHeight
      expandedContent={
        empty ? emptyState : <CardCategoryBreakdown data={data} expanded />
      }
    >
      {empty ? emptyState : <CardCategoryBreakdown data={data} />}
    </DebtDashboardChartPanel>
  )
}
