// @/modules/trading/trade/components/trade-page.tsx

'use client'

import { PortfolioOverview } from '@/modules/dashboard/trading/components/portfolio-overview.component'
import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import {
  BriefcaseBusiness,
  Calculator,
  ChevronDown,
  Plus,
} from 'lucide-react'
import { useState } from 'react'

import type { Instrument } from '@/modules/trading/instrument/schemas/instrument.schema'

import { deleteTradeAction } from '@/modules/trading/trade/actions/trade.actions'
import { TradeCreateModal } from '@/modules/trading/trade/components/trade-create-modal'
import { TradeEditModal } from '@/modules/trading/trade/components/trade-edit-modal'
import { TradeEmptyState } from '@/modules/trading/trade/components/trade-empty-state'
import { TradeList } from '@/modules/trading/trade/components/trade-list'
import { TradePositionList } from '@/modules/trading/trade/components/trade-position-list.component'
import { TradeSaleProjectionModal } from '@/modules/trading/trade/components/trade-sale-projection-modal'

import { deleteTradeSaleAction } from '@/modules/trading/trade-sale/actions/trade-sale.actions'
import { TradeSaleCreateModal } from '@/modules/trading/trade-sale/components/trade-sale-create-modal'
import { TradeSaleEditModal } from '@/modules/trading/trade-sale/components/trade-sale-edit-modal'
import type { TradeSale } from '@/modules/trading/trade-sale/schemas/trade-sale.schema'

import type { Trade } from '@/modules/trading/trade/schemas/trade.schema'
import { convertTradingAmount, type TradingCurrency } from '@/modules/trading/utils/currency-conversion'

import { HeroComponent } from '@/shared/components/hero-component'
import { RecordActionsComponent } from '@/shared/components/record-actions.component'
import { DeleteModal } from '@/shared/modals/delete-modal'

type TradePageProps = {
  trades: Trade[]
  market: 'US' | 'MX'
  instruments: Instrument[]
  displayCurrency: TradingCurrency
  usdMxnRate: number | null
}

export function TradePage({ trades, market, instruments, displayCurrency, usdMxnRate }: TradePageProps) {
  const [createOpen, setCreateOpen] = useState(false)
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null)
  const [deletingTrade, setDeletingTrade] = useState<Trade | null>(null)
  const [deletingSale, setDeletingSale] = useState<{
    trade: Trade
    sale: TradeSale
  } | null>(null)
  const [saleTrade, setSaleTrade] = useState<Trade | null>(null)
  const [editingSale, setEditingSale] = useState<TradeSale | null>(null)
  const [projectionOpen, setProjectionOpen] = useState(false)

  const openTrades = trades.filter((trade) => trade.status === 'OPEN')

  const closedTrades = trades.filter((trade) => trade.status === 'CLOSED')

  const saleById = new Map<number, TradeSale>()
  trades.forEach((trade) =>
    trade.sales.forEach((sale) => saleById.set(sale.tradeSaleId, sale)),
  )
  const saleHistory = [...saleById.values()].sort(
    (a, b) =>
      b.saleDate.localeCompare(a.saleDate) || b.tradeSaleId - a.tradeSaleId,
  )

  const marketInstruments = instruments.filter((item) => item.market === market)
  const canCreate = marketInstruments.length > 0
  const currency = market === 'US' ? 'USD' : 'MXN'
  const positions = trades.filter((trade) => trade.remainingQuantity > 0)
  const converted = (amount: number) => convertTradingAmount(amount, currency, displayCurrency, usdMxnRate)
  const overviewCurrency = converted(1) === null ? currency : displayCurrency
  const overviewAmount = (amount: number) => converted(amount) ?? amount
  const money = (amount: number) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency }).format(
      amount,
    )

  const handleCreate = () => {
    setCreateOpen(true)
  }

  const handleEdit = (trade: Trade) => {
    setEditingTrade(trade)
  }

  const handleConfirmDelete = async () => {
    if (!deletingTrade) return

    await deleteTradeAction(deletingTrade.tradeId)
  }

  const handleConfirmDeleteSale = async () => {
    if (!deletingSale) return

    await deleteTradeSaleAction(deletingSale.sale.tradeSaleId)
  }

  const handleSell = (trade: Trade) => {
    setSaleTrade(trade)
    setEditingSale(null)
  }

  const handleEditSale = (trade: Trade, sale: TradeSale) => {
    setSaleTrade(trade)
    setEditingSale(sale)
  }

  const handleCloseSale = () => {
    setSaleTrade(null)
    setEditingSale(null)
  }

  return (
    <>
      <div className="w-full space-y-7">
        <HeroComponent
          eyebrow={market === 'US' ? 'Trading · USA' : 'Trading · México'}
          title={
            market === 'US' ? 'Mercado estadounidense' : 'Mercado mexicano'
          }
          description={`Posiciones, cotizaciones y resultados en ${market === 'US' ? 'USD' : 'MXN'}.`}
          rightContent={{
            type: 'actions',
            info: [
              {
                label: 'Compras abiertas',
                value: openTrades.length,
                icon: BriefcaseBusiness,
              },
            ],
            items: [
              ...(positions.length > 0
                ? [
                    {
                      label: 'Proyectar venta',
                      icon: Calculator,
                      variant: 'secondary',
                      onClick: () => setProjectionOpen(true),
                    } as const,
                  ]
                : []),
              ...(canCreate
                ? [
                    {
                      label: 'Nueva compra',
                      icon: Plus,
                      variant: 'primary',
                      onClick: handleCreate,
                    } as const,
                  ]
                : []),
            ],
          }}
        />
        {trades.length > 0 && (
          <PortfolioOverview currency={overviewCurrency}
            currentValue={overviewAmount(positions.reduce((sum, trade) => sum + (trade.currentValue ?? 0), 0))}
            remainingCost={overviewAmount(positions.reduce((sum, trade) => sum + trade.remainingCost, 0))}
            projectedProfit={overviewAmount(positions.reduce((sum, trade) => sum + (trade.projectedProfit ?? 0), 0))}
            realizedProfit={overviewAmount(trades.reduce((sum, trade) => sum + trade.realizedProfit, 0))}
            hasQuotes={positions.length > 0 && positions.every((trade) => trade.currentValue !== null && trade.projectedProfit !== null)}
            hasSales={saleHistory.length > 0} />
        )}
        {trades.length === 0 ? (
          <TradeEmptyState canCreate={canCreate} onCreate={handleCreate} />
        ) : (
          <>
            <TradePositionList
              trades={positions}
              displayCurrency={displayCurrency}
              usdMxnRate={usdMxnRate}
              onEdit={handleEdit}
              onDelete={setDeletingTrade}
              onSell={handleSell}
            />

            <TradeArchiveSection
              trades={closedTrades}
              displayCurrency={displayCurrency}
              usdMxnRate={usdMxnRate}
              onEdit={handleEdit}
              onDelete={setDeletingTrade}
              onSell={handleSell}
              onEditSale={handleEditSale}
              onDeleteSale={(trade, sale) => setDeletingSale({ trade, sale })}
            />

            <TradeSaleHistory
              sales={saleHistory}
              currency={currency}
              money={money}
              onEdit={(sale) => {
                const trade = trades.find(
                  (item) => item.instrumentId === sale.instrumentId,
                )
                if (trade) handleEditSale(trade, sale)
              }}
              onDelete={(sale) => {
                const trade = trades.find(
                  (item) => item.instrumentId === sale.instrumentId,
                )
                if (trade) setDeletingSale({ trade, sale })
              }}
            />
          </>
        )}
      </div>

      {createOpen && (
        <TradeCreateModal
          market={market}
          instruments={marketInstruments}
          onClose={() => setCreateOpen(false)}
        />
      )}

      {editingTrade && (
        <TradeEditModal
          instruments={marketInstruments}
          trade={editingTrade}
          onClose={() => setEditingTrade(null)}
        />
      )}

      {deletingTrade && (
        <DeleteModal
          title="Eliminar compra"
          description="¿Seguro que deseas eliminar esta operación de trading?"
          onClose={() => setDeletingTrade(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {deletingSale && (
        <DeleteModal
          title="Eliminar venta"
          description={
            '¿Seguro que deseas eliminar esta venta de ' +
            deletingSale.trade.instrumentSymbol +
            '? Esta acción no se puede deshacer.'
          }
          onClose={() => setDeletingSale(null)}
          onConfirm={handleConfirmDeleteSale}
        />
      )}

      {saleTrade && editingSale === null && (
        <TradeSaleCreateModal
          trade={saleTrade}
          availableQuantity={trades
            .filter((item) => item.instrumentId === saleTrade.instrumentId)
            .reduce((sum, item) => sum + item.remainingQuantity, 0)}
          onClose={handleCloseSale}
        />
      )}

      {saleTrade && editingSale && (
        <TradeSaleEditModal
          sale={editingSale}
          maxQuantity={
            trades
              .filter((item) => item.instrumentId === editingSale.instrumentId)
              .reduce((sum, item) => sum + item.remainingQuantity, 0) +
            editingSale.quantity
          }
          onClose={handleCloseSale}
        />
      )}

      {projectionOpen && (
        <TradeSaleProjectionModal
          trades={positions}
          displayCurrency={displayCurrency}
          usdMxnRate={usdMxnRate}
          onClose={() => setProjectionOpen(false)}
        />
      )}
    </>
  )
}

type TradeSaleHistoryProps = {
  sales: TradeSale[]
  currency: string
  money: (amount: number) => string
  onEdit: (sale: TradeSale) => void
  onDelete: (sale: TradeSale) => void
}

function TradeSaleHistory({
  sales,
  currency,
  money,
  onEdit,
  onDelete,
}: TradeSaleHistoryProps) {
  if (sales.length === 0) return null

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          Ventas registradas
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          Cada venta aparece una sola vez. La ganancia descuenta ambas
          comisiones y usa el costo de los lotes consumidos por FIFO.
        </p>
      </div>
      <div className="overflow-hidden rounded-2xl border border-border bg-background">
        <div className="divide-y divide-border">
          {sales.map((sale) => (
            <article
              key={sale.tradeSaleId}
              className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-semibold text-foreground">
                    {sale.instrumentSymbol}
                  </span>
                  <span className="text-sm text-text-muted">
                    {sale.saleDate.split('-').reverse().join('/')}
                  </span>
                  <span className="text-sm text-text-muted">
                    {sale.quantity} acciones · <PrivateAmount>{money(sale.salePrice)}</PrivateAmount> por
                    acción
                  </span>
                </div>
                <p className="mt-1 text-xs text-text-muted">
                  FIFO desde {sale.allocations.length}{' '}
                  {sale.allocations.length === 1 ? 'compra' : 'compras'}:{' '}
                  {sale.allocations
                    .map(
                      (allocation) =>
                        `${allocation.quantity} del ${allocation.purchaseDate.split('-').reverse().join('/')}`,
                    )
                    .join(' · ')}
                </p>
              </div>
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="text-right">
                  <p className="text-[10px] font-medium uppercase tracking-wide text-text-muted">
                    Ganancia neta
                  </p>
                  <p
                    className={`text-sm font-semibold tabular-nums ${sale.realizedProfit >= 0 ? 'text-trading-positive' : 'text-trading-negative'}`}
                  >
                    {sale.realizedProfit >= 0 ? '+' : ''}
                    <PrivateAmount>{money(sale.realizedProfit)}</PrivateAmount>
                  </p>
                  <p className="text-xs text-text-muted">
                    Neto <PrivateAmount>{money(sale.netAmount)}</PrivateAmount> · costo <PrivateAmount>{money(sale.costBasis)}</PrivateAmount>{' '}
                    · comisión <PrivateAmount>{money(sale.commission)}</PrivateAmount> {currency}
                  </p>
                </div>
                <RecordActionsComponent
                  editLabel="Editar venta"
                  deleteLabel="Eliminar venta"
                  onEdit={() => onEdit(sale)}
                  onDelete={() => onDelete(sale)}
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

type TradeSectionProps = {
  title: string
  description: string
  trades: Trade[]
  onEdit: (trade: Trade) => void
  onDelete: (trade: Trade) => void
  onSell: (trade: Trade) => void
  onEditSale: (trade: Trade, sale: TradeSale) => void
  onDeleteSale: (trade: Trade, sale: TradeSale) => void
  showSalesHistory?: boolean
  showCount?: boolean
  displayCurrency: TradingCurrency
  usdMxnRate: number | null
}

function TradeArchiveSection({
  trades,
  onEdit,
  onDelete,
  onSell,
  onEditSale,
  onDeleteSale,
  showSalesHistory = false,
  displayCurrency,
  usdMxnRate,
}: Omit<TradeSectionProps, 'title' | 'description'>) {
  if (trades.length === 0) {
    return null
  }

  return (
    <section className="space-y-4">
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-2 py-2 transition hover:bg-surface/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 [&::-webkit-details-marker]:hidden">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              Compras cerradas
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Consulta las compras cuyas acciones ya vendiste por completo.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="rounded-full bg-background px-2.5 py-1 text-xs font-medium text-text-muted ring-1 ring-border">
              {trades.length}
            </span>
            <ChevronDown
              className="size-4 text-text-muted transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </div>
        </summary>
        <div className="pt-4">
          <TradeList
            trades={trades}
            onEdit={onEdit}
            onDelete={onDelete}
            onSell={onSell}
            onEditSale={onEditSale}
            onDeleteSale={onDeleteSale}
            showSalesHistory={showSalesHistory}
            displayCurrency={displayCurrency}
            usdMxnRate={usdMxnRate}
          />
        </div>
      </details>
    </section>
  )
}
