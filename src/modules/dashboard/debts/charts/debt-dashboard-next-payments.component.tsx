import Link from 'next/link'
import { CardArtwork } from '@/modules/debts/card/components/card-artwork'
import type { Card } from '@/modules/debts/card/schemas/card.schema'
import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import { formatCalendarDate } from '@/shared/utils/date-format'
import { formatMoney } from '@/shared/utils/number-format'
import type {
  DebtDashboard,
  DebtDashboardStatement,
} from '../schemas/debt-dashboard.schema'
import { DebtDashboardChartPanel } from './debt-dashboard-chart-panel.component'

type Props = Pick<DebtDashboard, 'statements' | 'debtors'> & { cards: Card[] }
type Balance = {
  id: number
  total: number
  entries: { statement: DebtDashboardStatement; amount: number }[]
}

export function DebtDashboardNextPayments({
  statements,
  debtors,
  cards,
}: Props) {
  const images = new Map(cards.map((card) => [card.cardId, card.imagePath]))
  const names = new Map(debtors.map((d) => [d.debtorId, d.name]))
  const groups = new Map<number, Balance>()
  for (const statement of statements) {
    for (const [key, amount] of Object.entries(statement.pendingByDebtor)) {
      const id = Number(key)
      const group: Balance = groups.get(id) ?? { id, total: 0, entries: [] }
      group.total += amount
      group.entries.push({ statement, amount })
      groups.set(id, group)
    }
  }
  const people = [...groups.values()].sort((a, b) => b.total - a.total)

  const empty = (
    <p className="text-sm text-text-muted">
      Sin movimientos pendientes con estos filtros.
    </p>
  )
  const detail = (
    <>
      {!people.length && empty}
      <div className="divide-y divide-border">
        {people.map(({ id, entries, total }) => (
          <article key={id} className="py-3 first:pt-0">
            <div className="mb-2 flex items-center gap-3 text-sm">
              <span className="min-w-0 flex-1 wrap-anywhere font-medium">
                {names.get(id) ?? 'Persona ' + id}
              </span>
              <span className="font-semibold tabular-nums sm:text-base">
                <PrivateAmount>{formatMoney(total)}</PrivateAmount>
              </span>
            </div>
            {entries.map(({ statement: s, amount }) => (
              <Link
                key={s.statementId}
                href={`/debts/statement/${s.statementId}`}
                className="mb-2 flex flex-wrap items-center gap-2 rounded-xl bg-surface p-2.5 text-sm hover:bg-primary-soft sm:gap-3"
              >
                <CardArtwork
                  bank={s.bank}
                  cardName={s.cardName}
                  imagePath={images.get(s.cardId)}
                  size="dashboard-compact"
                  className="shadow-none"
                />
                <span className="min-w-24 flex-1 wrap-anywhere">
                  <span className="font-medium">{s.cardName}</span>
                  <span className="block text-xs text-text-muted">
                    {s.bank}
                    {s.cardType === 'EXTENSION' &&
                      ' · ' + (s.titularName || 'Extensión')}
                  </span>
                  <span className="block text-xs text-text-muted">
                    Estado {s.month}/{s.year}
                    {s.paymentDate &&
                      ' · Fecha límite ' + formatCalendarDate(s.paymentDate)}
                  </span>
                </span>
                <span className="ml-auto font-medium tabular-nums">
                  <PrivateAmount>{formatMoney(amount)}</PrivateAmount>
                </span>
              </Link>
            ))}
          </article>
        ))}
      </div>
      <Link
        href="/debts/payments"
        className="mt-2 inline-block text-sm font-medium text-primary hover:underline"
      >
        Ver próximos pagos →
      </Link>
    </>
  )

  return (
    <DebtDashboardChartPanel
      eyebrow="Saldo pendiente"
      title="¿Quién debe qué?"
      description="Saldo por persona y tarjeta del periodo."
      icon="calendar"
      fixedHeight
      expandedContent={detail}
    >
      {!people.length && empty}
      <ul className="divide-y divide-border">
        {people.slice(0, 3).map(({ id, entries, total }) => {
          const cards = [
            ...new Map(
              entries.map(({ statement }) => [statement.userCardId, statement]),
            ).values(),
          ]
          const labels = cards.map(
            (card) =>
              card.cardName +
              (card.cardType === 'EXTENSION' ? ' · Extensión' : ''),
          )
          return (
            <li key={id} className="flex items-center gap-3 py-2.5">
              <div className="flex shrink-0 -space-x-8">
                {cards.slice(0, 2).map((card) => (
                  <CardArtwork
                    key={card.userCardId}
                    bank={card.bank}
                    cardName={card.cardName}
                    imagePath={images.get(card.cardId)}
                    size="dashboard-compact"
                    className="overflow-hidden shadow-none ring-2 ring-background"
                  />
                ))}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {names.get(id) ?? 'Persona ' + id}
                </p>
                <p
                  className="truncate text-xs text-text-muted"
                  title={labels.join(', ')}
                >
                  {labels.slice(0, 2).join(', ')}
                  {cards.length > 2 && ' +' + (cards.length - 2)}
                </p>
              </div>
              <span className="text-sm font-semibold tabular-nums">
                <PrivateAmount>{formatMoney(total)}</PrivateAmount>
              </span>
            </li>
          )
        })}
      </ul>
    </DebtDashboardChartPanel>
  )
}
