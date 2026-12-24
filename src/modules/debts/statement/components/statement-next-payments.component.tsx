// @/modules/debts/statement/components/statement-next-payments.component.tsx

'use client'

import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import { FormErrorToast } from '@/shared/components/form-error-toast.component'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { CalendarDays, Check, CircleAlert } from 'lucide-react'

import { markStatementEntriesPaidAction } from '@/modules/debts/statement-entry/actions/statement-entry.actions'
import type { StatementNextPayment } from '@/modules/debts/statement/schemas/statement.schema'
import { CardArtwork } from '@/modules/debts/card/components/card-artwork'
import type { Card } from '@/modules/debts/card/schemas/card.schema'
import { NavigationHint } from '@/shared/components/navigation-hint.component'

type DebtorPayment = StatementNextPayment['debtors'][number]

type Props = {
  payments?: StatementNextPayment[]
  cards?: Card[]
  mode?: 'full' | 'summary'
  showHeader?: boolean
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
  if (!value) return 'Fecha pendiente'
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

function formatStatementPeriod(year: number, month: number) {
  return new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' })
    .format(new Date(year, month - 1, 1))
}

function DebtorPaymentRow({
  debtor,
  onPay,
  pending,
  payingDebtorId,
  href,
  compact = false,
}: {
  debtor: DebtorPayment
  onPay: (debtor: DebtorPayment) => void
  pending: boolean
  payingDebtorId: number | null
  href: string
  compact?: boolean
}) {
  const paying = payingDebtorId === debtor.debtorId

  return (
    <div className="relative z-10 flex min-w-0 items-center gap-2 rounded-xl transition-colors hover:bg-foreground/[0.025]">
      <Link href={href} className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 py-2.5 focus-visible:outline-2 focus-visible:outline-primary">
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1 text-sm font-medium text-foreground group-hover:text-primary">
            {debtor.debtorName}
            <NavigationHint className="size-3.5" />
          </span>
          <span className="block text-xs text-text-muted">
            {debtor.pendingEntries} {debtor.pendingEntries === 1 ? 'movimiento pendiente' : 'movimientos pendientes'}
          </span>
        </span>
        <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
          <PrivateAmount>{formatMoney(debtor.totalPending)}</PrivateAmount>
        </span>
      </Link>
      <button
        type="button"
        disabled={pending}
        onClick={() => onPay(debtor)}
        aria-label={`Marcar pagado lo que debe ${debtor.debtorName}`}
        title={compact ? `Marcar pagado · ${debtor.debtorName}` : undefined}
        className={compact
          ? 'inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary-soft/50 text-primary transition hover:bg-primary-soft disabled:cursor-wait disabled:opacity-60'
          : 'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/20 bg-primary-soft/50 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary-soft disabled:cursor-wait disabled:opacity-60'}
      >
        {paying
          ? <CircleAlert size={14} className="animate-pulse" aria-hidden="true" />
          : <Check size={14} aria-hidden="true" />}
        {!compact && 'Marcar pagado'}
      </button>
    </div>
  )
}

function PaymentSummaryRow({
  payment,
  imagePath,
}: {
  payment: StatementNextPayment
  imagePath?: string | null
}) {
  const visibleDebtors = payment.debtors.slice(0, 2)
  const remainingDebtors = payment.debtors.length - visibleDebtors.length

  return (
    <article className="grid min-w-0 flex-1 grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] items-center gap-3 border-b border-border/70 py-2.5 last:border-b-0">
      <Link
        href={`/debts/statement/${payment.statementId}`}
        aria-label={`Abrir estado de cuenta de ${payment.cardName}`}
        className="group flex min-w-0 items-center gap-2.5 rounded-xl py-1 transition hover:bg-primary-soft/20"
      >
        <CardArtwork
          bank={payment.bank}
          cardName={payment.cardName}
          imagePath={imagePath}
          size="dashboard-compact"
          className="shadow-none"
        />
        <span className="min-w-0">
          <span className="flex min-w-0 items-center gap-1 text-xs font-semibold text-foreground group-hover:text-primary">
            <span className="truncate">{payment.cardName}{payment.cardType === 'EXTENSION' ? ' · Extensión' : ''}</span>
            <NavigationHint className="size-3" />
          </span>
          <span className="block truncate text-[10px] text-text-muted">
            {payment.cardType === 'EXTENSION' && payment.titularName ? `De ${payment.titularName} · ` : ''}{payment.bank}
          </span>
          <span className="mt-1 flex min-w-0 items-center gap-1 text-[10px] text-text-muted">
            <CalendarDays size={11} className="shrink-0" aria-hidden="true" />
            <span className="truncate">{formatDate(payment.paymentDate)}</span>
          </span>
        </span>
      </Link>

      <div className="min-w-0">
        <div className="mb-1 flex items-baseline justify-between gap-2">
          <span className="truncate text-[10px] text-text-muted">
            {payment.pendingEntries} {payment.pendingEntries === 1 ? 'mov. pendiente' : 'movs. pendientes'}
          </span>
          <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
            <PrivateAmount>{formatMoney(payment.totalPending)}</PrivateAmount>
          </span>
        </div>
        <div className="grid min-w-0 grid-cols-2 gap-x-2">
          {visibleDebtors.map((debtor) => (
            <Link
              key={debtor.debtorId}
              href={`/debts/statement/${payment.statementId}?debtorId=${debtor.debtorId}`}
              title={`Ver movimientos de ${debtor.debtorName}`}
              className="group flex min-w-0 items-center justify-between gap-1 rounded-lg bg-surface/70 px-2 py-1.5 transition hover:bg-primary-soft/50"
            >
              <span className="flex min-w-0 items-center gap-0.5 truncate text-[10px] text-text-muted">
                {debtor.debtorName}
              </span>
              <span className="shrink-0 text-[10px] font-medium tabular-nums text-foreground">
                <PrivateAmount>{formatMoney(debtor.totalPending)}</PrivateAmount>
              </span>
              <NavigationHint className="size-3" />
            </Link>
          ))}
        </div>
        {remainingDebtors > 0 && (
          <p className="mt-1 text-right text-[10px] text-text-muted">
            + {remainingDebtors} {remainingDebtors === 1 ? 'persona' : 'personas'}
          </p>
        )}
      </div>
    </article>
  )
}

export function StatementNextPayments({
  payments = [],
  cards = [],
  mode = 'full',
  showHeader = true,
}: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [payingDebtorId, setPayingDebtorId] = useState<number | null>(null)

  const cardById = new Map(cards.map((card) => [card.cardId, card]))
  const summaryPayments = payments.slice(0, 3)

  const pay = (debtor: DebtorPayment) => {
    setError(null)
    setPayingDebtorId(debtor.debtorId)
    startTransition(async () => {
      const result = await markStatementEntriesPaidAction(debtor.pendingEntryIds)
      if (!result.success) setError(result.message)
      else router.refresh()
      setPayingDebtorId(null)
    })
  }

  return (
    <section className={mode === 'summary' ? 'flex h-full min-h-0 flex-col' : 'space-y-3'} aria-label="Pagos pendientes por tarjeta">
      {showHeader && (
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-text-muted">Pagos por tarjeta</p>
            <h2 className="mt-1 text-base font-semibold text-foreground">¿Quién debe qué?</h2>
            <p className="mt-1 text-xs text-text-muted">El siguiente vencimiento de cada tarjeta y sus movimientos pendientes.</p>
          </div>
          <span className="hidden rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary sm:inline-flex">
            {payments.length} {payments.length === 1 ? 'tarjeta' : 'tarjetas'}
          </span>
        </div>
      )}

      {error && <FormErrorToast message={error} />}

      {payments.length === 0 ? (
        <div className="flex min-h-32 flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 px-6 py-6 text-center">
          <p className="text-sm font-medium text-foreground">No hay pagos pendientes por vencer</p>
          <p className="mt-1 max-w-lg text-xs leading-5 text-text-muted">Aquí aparecen estados con saldo pendiente cuyo periodo terminó y cuya fecha de pago todavía no llega.</p>
        </div>
      ) : mode === 'summary' ? (
        <div className="flex min-h-0 flex-1 flex-col justify-evenly">
          {summaryPayments.map((payment) => (
            <PaymentSummaryRow
              key={payment.userCardId}
              payment={payment}
              imagePath={cardById.get(payment.cardId)?.imagePath}
            />
          ))}
          {payments.length > summaryPayments.length && (
            <p className="px-1 text-[11px] text-text-muted">
              + {payments.length - summaryPayments.length} tarjetas · amplía para consultar todos los vencimientos
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {payments.map((payment) => (
            <article
              key={payment.userCardId}
              className="relative grid min-w-0 grid-cols-1 items-center gap-4 rounded-2xl border border-border bg-background p-4 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-6 sm:p-5"
            >
              <Link
                href={`/debts/statement/${payment.statementId}`}
                className="group grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl p-1 transition after:absolute after:inset-0 after:rounded-2xl hover:bg-primary-soft/20 focus-visible:outline-2 focus-visible:outline-primary"
                aria-label={`Abrir estado de cuenta de ${payment.cardName}`}
              >
                <CardArtwork
                  bank={payment.bank}
                  cardName={payment.cardName}
                  imagePath={cardById.get(payment.cardId)?.imagePath}
                  size="dashboard-expanded"
                />
                <span className="min-w-0">
                  <span className="flex min-w-0 items-center gap-1 text-sm font-semibold text-foreground group-hover:text-primary">
                    <span className="truncate">{payment.cardName}{payment.cardType === 'EXTENSION' ? ' · Extensión' : ''}</span>
                    <NavigationHint className="size-3.5" />
                  </span>
                  <span className="block truncate text-xs text-text-muted">
                    {payment.cardType === 'EXTENSION' && payment.titularName ? `De ${payment.titularName} · ` : ''}{payment.bank} · {formatStatementPeriod(payment.statementYear, payment.statementMonth)}
                  </span>
                  <span className="mt-2 flex min-w-0 items-center gap-1.5 text-xs text-text-muted">
                    <CalendarDays size={13} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">Pagar antes del {formatDate(payment.paymentDate)}</span>
                  </span>
                  <span className="mt-2 flex items-baseline justify-between gap-2 border-t border-border/70 pt-2">
                    <span className="text-[11px] text-text-muted">
                      {payment.pendingEntries} {payment.pendingEntries === 1 ? 'movimiento pendiente' : 'movimientos pendientes'}
                    </span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
                      <PrivateAmount>{formatMoney(payment.totalPending)}</PrivateAmount>
                    </span>
                  </span>
                </span>
              </Link>

              <div className="min-w-0 divide-y divide-border/70">
                {payment.debtors.map((debtor) => (
                  <DebtorPaymentRow
                    key={debtor.debtorId}
                    debtor={debtor}
                    href={`/debts/statement/${payment.statementId}?debtorId=${debtor.debtorId}`}
                    onPay={pay}
                    pending={pending}
                    payingDebtorId={payingDebtorId}
                  />
                ))}
              </div>

              <span className="sr-only">
                {payment.pendingEntries} movimientos pendientes por <PrivateAmount>{formatMoney(payment.totalPending)}</PrivateAmount>
              </span>

            </article>
          ))}
        </div>
      )}
    </section>
  )
}
