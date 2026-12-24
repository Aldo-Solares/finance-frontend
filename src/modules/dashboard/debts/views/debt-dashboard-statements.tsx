// @/modules/dashboard/debts/views/debt-dashboard-statements.tsx

import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import Link from 'next/link'

import { CalendarDays, CircleCheck, Clock3 } from 'lucide-react'

import { CardArtwork } from '@/modules/debts/card/components/card-artwork'
import type { Card } from '@/modules/debts/card/schemas/card.schema'
import { formatDisplayDate } from '@/shared/utils/date-format'
import { NavigationHint } from '@/shared/components/navigation-hint.component'
import { DebtDashboardPanelHeader } from '@/modules/dashboard/debts/views/debt-dashboard-panel-header'
import type {
  DebtDashboardStatement,
  DebtDashboardStatus,
} from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'

type DebtDashboardStatementsProps = {
  statements: DebtDashboardStatement[]
  cards: Card[]
  limit?: number
}

const statusLabels: Record<DebtDashboardStatus, string> = {
  UPCOMING: 'Próximo',
  ACTIVE: 'Activo',
  PAYMENT_PENDING: 'Pago pendiente',
  CLOSED: 'Cerrado',
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function formatDate(value: string | null) {
  if (!value) {
    return 'Sin fecha'
  }

  return formatDisplayDate(value)
}

function getStatusClassName(statement: DebtDashboardStatement) {
  switch (statement.status) {
    case 'CLOSED':
      return 'border-primary/30 bg-primary-soft/50 text-primary'
    case 'PAYMENT_PENDING':
      return 'border-primary/15 bg-primary-soft text-primary'
    case 'UPCOMING':
      return 'border-primary/10 bg-primary-soft/40 text-primary'
    default:
      return 'border-border bg-surface text-text-muted'
  }
}

function getStatusIcon(statement: DebtDashboardStatement) {
  return statement.status === 'CLOSED' ? CircleCheck : Clock3
}

export function DebtDashboardStatements({
  statements,
  cards,
  limit = 3,
}: DebtDashboardStatementsProps) {
  const cardById = new Map(cards.map((card) => [card.cardId, card]))
  const recentStatements = [...statements]
    .sort((left, right) => right.year * 12 + right.month - (left.year * 12 + left.month))
    .slice(0, limit)

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <DebtDashboardPanelHeader
          eyebrow="Detalle"
          title="Estados de cuenta recientes"
          description="Consulta el saldo y el estado de tus últimos periodos."
          icon={CalendarDays}
        />
        <Link
          href="/debts/statement"
          className="group mb-1 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary-soft/60"
        >
          Ver todos
          <NavigationHint className="size-3.5" />
        </Link>
      </div>

      {recentStatements.length === 0 ? (
        <div className="flex min-h-32 items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 px-6 text-center">
          <p className="text-sm text-text-muted">
            No hay estados de cuenta para este periodo.
          </p>
        </div>
      ) : (
        <div className="grid items-stretch gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {recentStatements.map((statement) => {
            const StatusIcon = getStatusIcon(statement)
            const card = cardById.get(statement.cardId)

            return (
              <Link
                key={statement.statementId}
                href={`/debts/statement/${statement.statementId}`}
                className={[
                  'group relative flex h-full flex-col overflow-hidden rounded-2xl',
                  'border border-border/70 bg-background p-5 shadow-sm shadow-black/[0.025]',
                  'transition-all duration-200',
                  'hover:-translate-y-0.5 hover:border-primary/25',
                  'hover:shadow-sm',
                ].join(' ')}
              >
                <div className="grid min-h-14 grid-cols-[4.5rem_minmax(0,1fr)_1rem] items-center gap-3">
                  <CardArtwork
                    bank={statement.bank}
                    cardName={statement.cardName}
                    imagePath={card?.imagePath}
                    className="!w-[4.5rem] rounded-md shadow-none"
                  />
                  <div className="min-w-0">
                    <p className="flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground">
                      <span className="truncate">{statement.cardName}{statement.cardType === 'EXTENSION' ? ` · Extensión${statement.titularName ? ` de ${statement.titularName}` : ''}` : ''}</span>
                    </p>

                    <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-text-muted">
                      <CalendarDays className="h-3 w-3" />
                      <span className="truncate">{statement.bank} · {statement.month}/{statement.year}</span>
                    </div>
                  </div>

                  <NavigationHint />
                </div>

                <div className="mt-5 grid min-h-12 grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-text-muted">
                      Gastos
                    </p>

                    <p className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                      <PrivateAmount>{formatMoney(statement.totalExpenses)}</PrivateAmount>
                    </p>
                  </div>

                  <span
                    className={[
                      'inline-flex shrink-0 items-center gap-1.5 rounded-full',
                      'max-w-full whitespace-nowrap border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.06em]',
                      getStatusClassName(statement),
                    ].join(' ')}
                  >
                    <StatusIcon className="h-3 w-3" />
                    {statusLabels[statement.status]}
                  </span>
                </div>

                <div className="mt-auto grid grid-cols-3 divide-x divide-border border-t border-border pt-4">
                  <div className="pr-3">
                    <p className="text-[10px] text-text-muted">Pagado</p>

                    <p className="mt-1 truncate text-xs font-semibold text-foreground">
                      <PrivateAmount>{formatMoney(statement.totalPaid)}</PrivateAmount>
                    </p>
                  </div>

                  <div className="px-3">
                    <p className="text-[10px] text-text-muted">Pendiente</p>

                    <p className="mt-1 truncate text-xs font-semibold text-foreground">
                      <PrivateAmount>{formatMoney(statement.totalPending)}</PrivateAmount>
                    </p>
                  </div>

                  <div className="pl-3">
                    <p className="text-[10px] text-text-muted">Pago</p>

                    <p className="mt-1 truncate text-xs font-semibold text-foreground">
                      {formatDate(statement.paymentDate)}
                    </p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}
