// @/modules/dashboard/debts/charts/debt-dashboard-msi-progress.component.tsx

import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import { CalendarDays } from 'lucide-react'

import { DebtDashboardChartPanel } from '@/modules/dashboard/debts/charts/debt-dashboard-chart-panel.component'
import type { DebtDashboardMsiPurchase } from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'
import { CardArtwork } from '@/modules/debts/card/components/card-artwork'
import { formatDashboardMoney } from '@/modules/dashboard/debts/utils/debt-dashboard-formatters'

type Props = {
  purchases: DebtDashboardMsiPurchase[]
}

type CardGroup = {
  userCardId: number
  bank: string
  cardName: string
  cardType: 'PRIMARY' | 'EXTENSION'
  titularName: string | null
  purchases: DebtDashboardMsiPurchase[]
  totalPurchases: number
}

const purchaseDateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function groupByCard(purchases: DebtDashboardMsiPurchase[]) {
  return purchases.reduce<CardGroup[]>((groups, purchase) => {
    const index = groups.findIndex(
      (group) =>
        group.userCardId === purchase.userCardId,
    )

    if (index >= 0) {
      return groups.map((group, groupIndex) =>
        groupIndex === index
          ? {
              ...group,
              purchases: [...group.purchases, purchase],
              totalPurchases: group.totalPurchases + 1,
            }
          : group,
      )
    }

    return [
      ...groups,
      {
        bank: purchase.bank,
        cardName: purchase.cardName,
        userCardId: purchase.userCardId,
        cardType: purchase.cardType,
        titularName: purchase.titularName,
        purchases: [purchase],
        totalPurchases: 1,
      },
    ]
  }, [])
}

function MsiPurchaseList({
  purchases,
  expanded = false,
}: Props & { expanded?: boolean }) {
  const allGroups = groupByCard(purchases)
  const groups = expanded
    ? allGroups
    : allGroups.slice(0, 3).map((group) => ({
        ...group,
        purchases: [...group.purchases]
          .sort((left, right) => right.monthlyAmount - left.monthlyAmount)
          .slice(0, 1),
      }))

  return (
    <div className={expanded ? 'space-y-4' : 'flex h-full flex-col'}>
      <div
        className={
          expanded ? 'space-y-3' : 'flex min-h-0 flex-1 flex-col justify-evenly'
        }
      >
        {groups.map((group) => (
          <article
            key={group.userCardId}
            className={
              expanded
                ? 'grid grid-cols-1 items-start gap-4 rounded-2xl border border-border bg-surface/45 p-4 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:items-center sm:gap-6 sm:p-5'
                : 'grid min-h-24 flex-1 grid-cols-1 items-center gap-2 border-b border-border/70 py-2 last:border-b-0 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] sm:gap-3'
            }
          >
            <div className="flex min-w-0 items-center gap-2">
              <CardArtwork
                bank={group.bank}
                cardName={group.cardName}
                imagePath={group.purchases[0]?.imagePath}
                size={expanded ? 'dashboard-expanded' : 'dashboard-compact'}
                className="shadow-none"
              />
              <div className="min-w-0 flex-1">
                <p
                  className={`${expanded ? 'text-base' : 'text-xs'} truncate font-semibold text-foreground`}
                  title={group.cardName}
                >
                  {group.cardName}{group.cardType === 'EXTENSION' ? ' · Extensión' : ''}
                </p>
                <p
                  className={`${expanded ? 'text-sm' : 'text-[11px]'} truncate text-text-muted`}
                  title={group.bank}
                >
                  {group.cardType === 'EXTENSION' && group.titularName ? `De ${group.titularName} · ` : ''}{group.bank}
                </p>
                <p
                  className={`${expanded ? 'mt-2 text-xs' : 'mt-0.5 text-[10px]'} text-text-muted`}
                >
                  {group.totalPurchases}{' '}
                  {group.totalPurchases === 1 ? 'compra MSI' : 'compras MSI'}
                </p>
              </div>
            </div>

            <div
              className={
                expanded ? 'space-y-3' : 'flex h-full flex-col justify-evenly'
              }
            >
              {group.purchases.map((purchase) => {
                const progress = Math.min(
                  100,
                  (purchase.paidInstallments / purchase.totalMonthlyPayments) *
                    100,
                )

                return (
                  <div
                    key={purchase.msiPurchaseId}
                    className={
                      expanded
                        ? 'rounded-xl border border-border/70 bg-background p-3 sm:p-4'
                        : 'flex flex-1 flex-col justify-center border-t border-border/60 pt-1.5 first:border-t-0 first:pt-0'
                    }
                  >
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
                      <p
                        className={`${expanded ? 'text-sm' : 'text-xs'} min-w-0 truncate font-medium text-foreground`}
                        title={purchase.description}
                      >
                        {purchase.description}
                      </p>
                      <span
                        className={`${expanded ? 'text-sm' : 'text-[11px]'} shrink-0 font-semibold tabular-nums text-foreground`}
                      >
                        <PrivateAmount>{formatDashboardMoney(purchase.monthlyAmount)}</PrivateAmount> / mes
                      </span>
                    </div>

                    {expanded &&
                      (purchase.merchant || purchase.purchaseDate) && (
                        <p className="mt-1 flex min-w-0 items-center gap-1.5 truncate text-xs text-text-muted">
                          {purchase.merchant && (
                            <span className="truncate">
                              {purchase.merchant}
                            </span>
                          )}
                          {purchase.purchaseDate && (
                            <>
                              {purchase.merchant && (
                                <span aria-hidden="true">·</span>
                              )}
                              <CalendarDays
                                className="size-3 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="shrink-0">
                                {purchaseDateFormatter.format(
                                  new Date(`${purchase.purchaseDate}T00:00:00`),
                                )}
                              </span>
                            </>
                          )}
                        </p>
                      )}

                    <div
                      className={`${expanded ? 'mt-3 h-2' : 'mt-1 h-1.5'} overflow-hidden rounded-full bg-border/60`}
                      role="progressbar"
                      aria-label={`Avance de ${purchase.description}`}
                      aria-valuemin={0}
                      aria-valuemax={purchase.totalMonthlyPayments}
                      aria-valuenow={purchase.paidInstallments}
                      aria-valuetext={`${purchase.paidInstallments} de ${purchase.totalMonthlyPayments} mensualidades pagadas`}
                    >
                      <div
                        className="h-full rounded-full bg-[var(--dashboard-chart-2)]"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div
                      className={`${expanded ? 'mt-2 text-xs' : 'mt-1 text-xs'} flex flex-wrap items-center justify-between gap-2 leading-4`}
                    >
                      <span className="text-text-muted">
                        {purchase.paidInstallments}/
                        {purchase.totalMonthlyPayments} pagadas
                      </span>
                      <span className="font-medium text-foreground">
                        {purchase.remainingInstallments > 0 && (
                          <><PrivateAmount>{formatDashboardMoney(purchase.remainingInstallments * purchase.monthlyAmount)}</PrivateAmount> aprox. · </>
                        )}
                        {purchase.remainingInstallments === 0
                          ? 'Liquidada'
                          : `${purchase.remainingInstallments} por pagar`}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

export function DebtDashboardMsiProgress({ purchases }: Props) {
  const emptyState = (
    <p className="rounded-xl border border-dashed border-border bg-surface/40 px-4 py-8 text-center text-sm text-text-muted">
      No hay compras MSI activas para mostrar.
    </p>
  )

  return (
    <DebtDashboardChartPanel
      eyebrow="Compras a meses"
      title="Avance de MSI"
      description="La mensualidad más alta de cada tarjeta."
      icon="installments"
      expandedContent={
        purchases.length === 0 ? (
          emptyState
        ) : (
          <MsiPurchaseList purchases={purchases} expanded />
        )
      }
    >
      {purchases.length === 0 ? (
        emptyState
      ) : (
        <MsiPurchaseList purchases={purchases} />
      )}
    </DebtDashboardChartPanel>
  )
}
