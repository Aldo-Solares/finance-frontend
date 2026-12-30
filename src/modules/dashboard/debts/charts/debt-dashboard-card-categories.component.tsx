import { CardArtwork } from '@/modules/debts/card/components/card-artwork'
import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import { formatMoney } from '@/shared/utils/number-format'
import type { DebtDashboardCardCategory } from '../schemas/debt-dashboard.schema'

type Props = { data: DebtDashboardCardCategory[] }

export function CardCategoryBreakdown({ data }: Props) {
  const groups = new Map<number, DebtDashboardCardCategory[]>()
  for (const row of data) {
    const rows = groups.get(row.userCardId) ?? []
    rows.push(row)
    groups.set(row.userCardId, rows)
  }
  const cards = [...groups.values()].map(rows => ({
    card: rows[0],
    total: rows.reduce((sum, row) => sum + row.totalExpenses, 0),
    rows: rows.sort((a, b) => b.totalExpenses - a.totalExpenses),
  })).sort((a, b) => b.total - a.total)

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      {cards.map(({ card, rows, total }) => (
        <article key={card.userCardId} className="min-w-0 rounded-2xl border border-border p-4">
          <div className="mb-4 flex items-center gap-3">
            <CardArtwork bank={card.bank} cardName={card.cardName} imagePath={card.imagePath} size="dashboard-compact" />
            <div className="min-w-0 wrap-anywhere">
              <h4 className="font-semibold">{card.cardName}</h4>
              <p className="text-xs text-text-muted">{card.bank}{card.cardType === 'EXTENSION' && ' · ' + (card.titularName || 'Extensión')}</p>
              <PrivateAmount>{formatMoney(total)}</PrivateAmount>
            </div>
          </div>
          {rows.map(row => (
            <div key={row.categoryId} className="flex flex-wrap gap-2 border-t border-border py-2 text-sm tabular-nums">
              <span className="min-w-0 flex-1 wrap-anywhere">{row.categoryName}</span>
              <span className="text-text-muted">{total ? (100 * row.totalExpenses / total).toFixed(1) : 0}%</span>
              <PrivateAmount>{formatMoney(row.totalExpenses)}</PrivateAmount>
            </div>
          ))}
        </article>
      ))}
    </div>
  )
}
