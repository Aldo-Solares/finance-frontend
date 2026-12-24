// @/modules/trading/trade/components/trade-item.tsx
'use client'

import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import type { ReactNode } from 'react'
import Image from 'next/image'
import {
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  ReceiptText,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'

import type { TradeSale } from '@/modules/trading/trade-sale/schemas/trade-sale.schema'
import type { Trade } from '@/modules/trading/trade/schemas/trade.schema'
import { convertTradingAmount, type TradingCurrency } from '@/modules/trading/utils/currency-conversion'
import { formatDisplayDate, formatDisplayDateTime } from '@/shared/utils/date-format'
import { RecordActionsComponent } from '@/shared/components/record-actions.component'

type TradeItemProps = {
  trade: Trade
  onEdit: (trade: Trade) => void
  onDelete: (trade: Trade) => void
  onSell: (trade: Trade) => void
  onEditSale: (trade: Trade, sale: TradeSale) => void
  onDeleteSale: (trade: Trade, sale: TradeSale) => void
  showSalesHistory?: boolean
  displayCurrency: TradingCurrency
  usdMxnRate: number | null
}

const statusLabel = {
  OPEN: 'Abierta',
  PARTIALLY_SOLD: 'Venta parcial',
  CLOSED: 'Cerrada',
} as const

const statusClassName = {
  OPEN: 'border-primary/25 bg-primary-soft text-primary dark:border-primary/40 dark:bg-primary-soft dark:text-primary',
  PARTIALLY_SOLD:
    'border-trading-warning/20 bg-trading-warning-soft text-trading-warning',
  CLOSED: 'border-border bg-surface text-text-muted',
} as const

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function formatQuantity(value: number) {
  return new Intl.NumberFormat('es-MX', {
    maximumFractionDigits: 8,
  }).format(value)
}

function formatShares(value: number) {
  return formatQuantity(value) + ' ' + (value === 1 ? 'acción' : 'acciones')
}

function formatDate(value: string) {
  return formatDisplayDate(value)
}

export function TradeItem({
  trade,
  onEdit,
  onDelete,
  onSell,
  onEditSale,
  onDeleteSale,
  showSalesHistory = true,
  displayCurrency,
  usdMxnRate,
}: TradeItemProps) {
  const canSell = trade.status !== 'CLOSED' && trade.remainingQuantity > 0
  const hasSales = trade.sales.length > 0
  const projectedAmount = trade.projectedProfit === null ? null : convertTradingAmount(
    trade.projectedProfit,
    trade.currency as TradingCurrency,
    displayCurrency,
    usdMxnRate,
  )
  const projectedCurrency = projectedAmount === null ? trade.currency : displayCurrency

  return (
    <article className="min-w-0 overflow-hidden rounded-2xl border border-border bg-background shadow-sm transition-shadow duration-200 hover:shadow-md">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-surface/70 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary-soft text-xs font-bold text-primary">
            {trade.imagePath ? <Image src={trade.imagePath} alt={trade.instrumentName} fill sizes="48px" className="object-contain p-1" /> : trade.instrumentSymbol.slice(0, 4)}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-semibold tracking-tight text-foreground">
                {trade.instrumentSymbol}
              </h3>

              <span
                className={
                  'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ' +
                  statusClassName[trade.status]
                }
              >
                {statusLabel[trade.status]}
              </span>

              {canSell && (
                <ProjectedResultBadge
                  trade={trade}
                  amount={projectedAmount}
                  currency={projectedCurrency}
                />
              )}
            </div>

            <p className="mt-0.5 truncate text-sm text-text-muted">
              {trade.instrumentName}
            </p>

            <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
              <span className="truncate">{trade.market === 'US' ? 'USA · USD' : 'México · MXN'}</span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5 shrink-0" />
                {formatDate(trade.purchaseDate)}
              </span>
            </div>
          </div>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {canSell && (
            <button
              type="button"
              onClick={() => onSell(trade)}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <TrendingDown className="size-4" />
              Vender
            </button>
          )}

          <RecordActionsComponent
            editLabel={`Editar compra ${trade.instrumentSymbol}`}
            deleteLabel={`Eliminar compra ${trade.instrumentSymbol}`}
            onEdit={() => onEdit(trade)}
            onDelete={() => onDelete(trade)}
            className="border-l border-border pl-2"
          />
        </div>
      </header>

      <div className="px-4 py-4 sm:px-5">
        <div className="grid min-w-0 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3">
          <section className="min-w-0 bg-background p-4">
            <SectionLabel icon={<ReceiptText className="size-4" />}>
              Compra
            </SectionLabel>

            <p className="mt-3 text-xl font-semibold leading-tight tabular-nums text-foreground">
              {formatShares(trade.quantity)}
            </p>

            <p className="mt-1 text-xs text-text-muted">
              <PrivateAmount>{formatMoney(trade.purchasePricePerShare, trade.currency)}</PrivateAmount> por acción
            </p>

            <div className="mt-4 space-y-2 border-t border-border pt-3">
              <MetricRow
                label="Valor de compra"
                value={formatMoney(trade.purchaseGrossAmount, trade.currency)}
              />
              <MetricRow
                label="Comisión de compra"
                value={formatMoney(trade.purchaseCommission, trade.currency)}
              />
              <MetricRow
                label="Total pagado"
                value={formatMoney(trade.purchaseTotalCost, trade.currency)}
                strong
              />
            </div>
          </section>

          <section className="min-w-0 bg-background p-4">
            <SectionLabel
              icon={<TrendingDown className="size-4" />}
              accent="sale"
            >
              Ventas
            </SectionLabel>

            <p className="mt-3 text-xl font-semibold leading-tight tabular-nums text-foreground">
              {formatShares(trade.soldQuantity)}
            </p>

            <p className="mt-1 text-xs text-text-muted">
              {hasSales
                ? trade.sales.length +
                  ' ' +
                  (trade.sales.length === 1
                    ? 'venta registrada'
                    : 'ventas registradas')
                : 'Sin ventas registradas'}
            </p>

            <div className="mt-4 space-y-2 border-t border-border pt-3">
              <MetricRow
                label="Venta bruta"
                value={formatMoney(trade.totalSaleAmount, trade.currency)}
              />
              <MetricRow
                label="Comisiones"
                value={formatMoney(trade.totalSaleCommissions, trade.currency)}
              />
              <MetricRow
                label="Por vender"
                value={formatShares(trade.remainingQuantity)}
                strong
              />
            </div>
          </section>

          <section className="min-w-0 bg-background p-4">
            <SectionLabel icon={<CircleDollarSign className="size-4" />}>
              Resultado
            </SectionLabel>

            {trade.projectedProfit !== null ? (
              <>
                <p className={['mt-3 text-xl font-semibold leading-tight tabular-nums', trade.projectedProfit >= 0 ? 'text-trading-positive' : 'text-trading-negative'].join(' ')}>
                  {trade.projectedProfit >= 0 ? '+' : ''}<PrivateAmount>{formatMoney(projectedAmount ?? trade.projectedProfit, projectedCurrency)}</PrivateAmount>
                </p>
                <p className="mt-1 text-xs text-text-muted">Descuenta compra y venta estimada</p>
              </>
            ) : hasSales ? (
              <>
                <p
                  className={[
                    'mt-3 text-xl font-semibold leading-tight tabular-nums',
                    trade.realizedProfit >= 0
                      ? 'text-trading-positive'
                      : 'text-trading-negative',
                  ].join(' ')}
                >
                  {trade.realizedProfit >= 0 ? '+' : ''}
                  <PrivateAmount>{formatMoney(trade.realizedProfit, trade.currency)}</PrivateAmount>
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  Ganancia o pérdida realizada
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 text-xl font-semibold leading-tight text-foreground">
                  Pendiente
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  Se calcula al registrar una venta
                </p>
              </>
            )}

            <div className="mt-4 space-y-2 border-t border-border pt-3">
              <MetricRow label="Precio actual" value={trade.currentPrice === null ? 'Sin cotización' : formatMoney(trade.currentPrice, trade.currency)} />
              <MetricRow label="Valor actual" value={trade.currentValue === null ? '—' : formatMoney(trade.currentValue, trade.currency)} />
              <MetricRow
                label="Costo de compra restante"
                value={formatMoney(trade.remainingCost, trade.currency)}
                strong
              />
              {trade.priceUpdatedAt && <p className="text-[11px] text-text-muted">Cotización: {formatDisplayDateTime(trade.priceUpdatedAt)}</p>}
              {trade.status === 'CLOSED' && (
                <p className="inline-flex items-center gap-1.5 pt-1 text-[11px] font-medium text-text-muted">
                  <CheckCircle2 className="size-3.5 text-trading-positive" />
                  Posición cerrada
                </p>
              )}
            </div>
          </section>
        </div>
      </div>

      {hasSales && showSalesHistory && (
        <section className="border-t border-border bg-surface/20 px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-foreground">
                Historial de ventas
              </h4>
              <p className="mt-0.5 text-xs text-text-muted">
                Selecciona una venta para editarla.
              </p>
            </div>

            <span className="rounded-full bg-background px-2.5 py-1 text-xs font-medium text-text-muted ring-1 ring-border">
              {trade.sales.length}{' '}
              {trade.sales.length === 1 ? 'venta' : 'ventas'}
            </span>
          </div>

          <div className="mt-5 space-y-7 sm:mt-6 sm:space-y-8">
            {trade.sales.map((sale, index) => (
              <div
                key={sale.tradeSaleId}
                className="flex min-w-0 items-stretch overflow-hidden rounded-2xl border-2 border-border border-l-4 border-l-primary/80 bg-background shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => onEditSale(trade, sale)}
                  aria-label={'Editar venta ' + (index + 1)}
                  className="min-w-0 flex-1 text-left transition hover:bg-surface/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40"
                >
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 sm:px-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background text-xs font-bold text-primary shadow-sm">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground">
                          Venta {index + 1}
                        </p>
                        <p className="mt-0.5 text-xs text-text-muted">
                          {formatDate(sale.saleDate)} ·{' '}
                          {formatShares(sale.quantity)} ·{' '}
                          <PrivateAmount>{formatMoney(sale.salePrice, trade.currency)}</PrivateAmount> por
                          acción
                        </p>
                      </div>
                    </div>

                    <div className="ml-auto text-right">
                      <p className="text-[10px] font-medium uppercase tracking-wide text-text-muted">
                        Recibiste
                      </p>
                      <p className="mt-0.5 text-sm font-semibold tabular-nums text-foreground">
                        <PrivateAmount>{formatMoney(sale.netAmount, trade.currency)}</PrivateAmount>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 p-4 sm:p-5">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <SaleMetric
                        label="Venta bruta"
                        value={formatMoney(sale.grossAmount, trade.currency)}
                      />
                      <SaleMetric
                        label="Costo asociado"
                        value={formatMoney(sale.costBasis, trade.currency)}
                      />
                      <SaleMetric
                        label="Resultado"
                        value={
                          (sale.realizedProfit >= 0 ? '+' : '') +
                          formatMoney(sale.realizedProfit, trade.currency)
                        }
                        valueClassName={
                          sale.realizedProfit >= 0
                            ? 'text-trading-positive'
                            : 'text-trading-negative'
                        }
                      />
                    </div>

                    <CommissionComparison
                      actual={sale.commission}
                      expected={sale.expectedCommission}
                      rate={sale.commissionRate}
                      valid={sale.commissionValid}
                      currency={trade.currency}
                    />
                  </div>
                </button>

                <div className="flex shrink-0 items-center border-l border-border bg-surface px-2 sm:px-3">
                  <RecordActionsComponent
                    deleteLabel={`Eliminar venta ${index + 1}`}
                    onDelete={() => onDeleteSale(trade, sale)}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}

function ProjectedResultBadge({ trade, amount, currency }: { trade: Trade; amount: number | null; currency: string }) {
  if (trade.projectedProfit === null) {
    return (
      <span className="inline-flex items-center rounded-full border border-border bg-background px-2.5 py-1 text-[10px] font-semibold text-text-muted">
        Sin cotización
      </span>
    )
  }

  const isProfit = trade.projectedProfit > 0
  const isLoss = trade.projectedProfit < 0
  const Icon = isLoss ? TrendingDown : TrendingUp
  const displayedProfit = amount ?? trade.projectedProfit
  const label = isProfit
    ? `Ganarías ${formatMoney(displayedProfit, currency)}`
    : isLoss
      ? `Perderías ${formatMoney(Math.abs(displayedProfit), currency)}`
      : 'En equilibrio'

  return (
    <span
      title="Estimación neta al precio actual, considerando las comisiones registradas y estimadas."
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold tabular-nums',
        isProfit
          ? 'border-trading-positive/20 bg-trading-positive-soft text-trading-positive'
          : isLoss
            ? 'border-trading-negative/20 bg-trading-negative-soft text-trading-negative'
            : 'border-border bg-surface text-text-muted',
      ].join(' ')}
    >
      {isProfit || isLoss ? <Icon className="size-3.5" aria-hidden="true" /> : null}
      <PrivateAmount>{label}</PrivateAmount>
      {trade.projectedProfitRate !== null && (isProfit || isLoss) && (
        <span className="opacity-75">
          · {Math.abs(trade.projectedProfitRate).toFixed(2)}%
        </span>
      )}
    </span>
  )
}

type SectionLabelProps = {
  children: ReactNode
  icon: ReactNode
  accent?: 'default' | 'sale'
}

function SectionLabel({
  children,
  icon,
  accent = 'default',
}: SectionLabelProps) {
  return (
    <div
      className={[
        'flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em]',
        accent === 'sale' ? 'text-primary' : 'text-text-muted',
      ].join(' ')}
    >
      {icon}
      <span>{children}</span>
    </div>
  )
}

type MetricRowProps = {
  label: string
  value: string
  strong?: boolean
}

function MetricRow({ label, value, strong = false }: MetricRowProps) {
  return (
    <div className="flex min-w-0 items-baseline justify-between gap-2">
      <span className="min-w-0 text-[11px] text-text-muted">{label}</span>
      <span
        className={[
          'shrink-0 text-right text-xs tabular-nums text-foreground',
          strong ? 'font-semibold' : 'font-medium',
        ].join(' ')}
      >
        <PrivateAmount>{value}</PrivateAmount>
      </span>
    </div>
  )
}

type SaleMetricProps = {
  label: string
  value: string
  valueClassName?: string
}

function SaleMetric({
  label,
  value,
  valueClassName = 'text-foreground',
}: SaleMetricProps) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-medium uppercase tracking-wide text-text-muted">
        {label}
      </p>
      <p
        className={[
          'mt-1 break-words text-xs font-semibold tabular-nums',
          valueClassName,
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  )
}

type CommissionComparisonProps = {
  actual: number
  expected: number
  rate: number
  valid: boolean
  currency: string
}

function CommissionComparison({
  actual,
  expected,
  rate,
  valid,
  currency,
}: CommissionComparisonProps) {
  return (
    <div className="mt-3 rounded-lg border border-border bg-surface/40 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-text-muted">
          Comisión
        </p>
        <span
          className={[
            'inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold',
            valid
              ? 'border-primary/20 bg-primary-soft text-primary dark:border-primary/30 dark:bg-primary-soft dark:text-primary'
              : 'border-trading-negative/20 bg-trading-negative-soft text-trading-negative',
          ].join(' ')}
        >
          {valid ? 'Coincide' : 'Revisar diferencia'}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-3">
        <div className="min-w-0">
          <p className="text-[10px] text-text-muted">Registrada</p>
          <p className="mt-0.5 break-words text-xs font-semibold tabular-nums text-foreground">
            <PrivateAmount>{formatMoney(actual, currency)}</PrivateAmount>
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] text-text-muted">Estimada · {rate}%</p>
          <p className="mt-0.5 break-words text-xs font-semibold tabular-nums text-foreground">
            <PrivateAmount>{formatMoney(expected, currency)}</PrivateAmount>
          </p>
        </div>
      </div>
    </div>
  )
}
