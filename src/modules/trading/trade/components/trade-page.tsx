// @/modules/trading/trade/components/trade-page.tsx

'use client'

import {
  BriefcaseBusiness,
  Calculator,
  ChartColumn,
  Layers,
  ReceiptText,
  Plus,
} from 'lucide-react'
import { useState } from 'react'

import type { Instrument } from '@/modules/trading/instrument/schemas/instrument.schema'

import { deleteTradeAction } from '@/modules/trading/trade/actions/trade.actions'
import { PortfolioOverview } from '@/modules/trading/trade/components/portfolio-overview.component'
import { TradeCreateModal } from '@/modules/trading/trade/components/trade-create-modal'
import { TradeEditModal } from '@/modules/trading/trade/components/trade-edit-modal'
import { TradeEmptyState } from '@/modules/trading/trade/components/trade-empty-state'
import { SaleList } from '@/modules/trading/trade/components/trade-list'
import { TradePositionList } from '@/modules/trading/trade/components/trade-position-list.component'
import { TradeSaleProjectionModal } from '@/modules/trading/trade/components/trade-sale-projection-modal'
import { TradingMonthlySummary } from '@/modules/trading/trade/components/trading-activity-chart.component'
import { getMonthlyActivity } from '@/modules/trading/trade/utils/monthly-activity'

import { deleteTradeSaleAction } from '@/modules/trading/trade-sale/actions/trade-sale.actions'
import { TradeSaleCreateModal } from '@/modules/trading/trade-sale/components/trade-sale-create-modal'
import { TradeSaleEditModal } from '@/modules/trading/trade-sale/components/trade-sale-edit-modal'
import type { TradeSale } from '@/modules/trading/trade-sale/schemas/trade-sale.schema'

import type { Trade } from '@/modules/trading/trade/schemas/trade.schema'
import { convertTradingAmount, type TradingCurrency } from '@/modules/trading/utils/currency-conversion'

import { HeroComponent } from '@/shared/components/hero-component'
import { DeleteModal } from '@/shared/modals/delete-modal'

type TradePageProps = {
  trades: Trade[]
  market: 'US' | 'MX'
  instruments: Instrument[]
  displayCurrency: TradingCurrency
  usdMxnRate: number | null
}

export function TradePage({ trades, market, instruments, displayCurrency, usdMxnRate }: TradePageProps) {
  const [section, setSection] = useState<'positions' | 'sales' | 'summary' | null>(null)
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

  const saleById = new Map<number, { sale: TradeSale; trade: Trade }>()
  trades.forEach((trade) =>
    trade.sales.forEach((sale) => saleById.set(sale.tradeSaleId, { sale, trade })),
  )
  const saleHistory = [...saleById.values()].sort(
    ({ sale: a }, { sale: b }) =>
      b.saleDate.localeCompare(a.saleDate) || b.tradeSaleId - a.tradeSaleId,
  )

  const marketInstruments = instruments.filter((item) => item.market === market)
  const canCreate = marketInstruments.length > 0
  const currency = market === 'US' ? 'USD' : 'MXN'
  const positions = trades.filter((trade) => trade.remainingQuantity > 0)
  const remainingCost = positions.reduce((sum, trade) => sum + trade.remainingCost, 0)
  const projectedProfit = positions.reduce((sum, trade) => sum + (trade.projectedProfit ?? 0), 0)
  const convertedProfit = convertTradingAmount(projectedProfit, currency, displayCurrency, usdMxnRate)
  const projectionCurrency = convertedProfit === null ? currency : displayCurrency

  const instrumentCount = new Set(positions.map(item => item.instrumentId)).size
  const sections = [
    { id: 'positions', label: 'Mis acciones', count: instrumentCount, icon: Layers },
    { id: 'sales', label: 'Ventas', count: saleHistory.length, icon: ReceiptText },
    { id: 'summary', label: 'Resumen', count: '12 meses', icon: ChartColumn },
  ] as const
  const active = section ?? (instrumentCount === 0 && saleHistory.length > 0 ? 'sales' : 'positions')
  const months = active === 'summary' ? getMonthlyActivity(trades, saleHistory) : null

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
      <div className="w-full space-y-5">
        <HeroComponent
          eyebrow="Trading · Operaciones"
          title={market === 'US' ? 'Estados Unidos' : 'México'}
          description={`Importes en ${currency} · Estimaciones en ${projectionCurrency}`}
          rightContent={{
            type: 'actions',
            info: [
              {
                label: 'Instrumentos distintos',
                value: instrumentCount,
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
        {projectionCurrency !== displayCurrency && (
          <p role="status" className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text-muted">
            Sin tipo de cambio disponible. Las proyecciones se muestran en {currency}.
          </p>
        )}
        {trades.length > 0 && (
          <PortfolioOverview hasPositions={positions.length > 0} currency={currency} projectionCurrency={projectionCurrency}
            currentValue={positions.reduce((sum, trade) => sum + (trade.currentValue ?? 0), 0)}
            remainingCost={remainingCost}
            projectedProfit={convertedProfit ?? projectedProfit}
            realizedProfit={trades.reduce((sum, trade) => sum + trade.realizedProfit, 0)}
            hasQuotes={positions.length > 0 && positions.every((trade) => trade.currentValue !== null && trade.projectedProfit !== null)}
            hasSales={saleHistory.length > 0} />
        )}
        {trades.length === 0 ? (
          <TradeEmptyState canCreate={canCreate} onCreate={handleCreate} />
        ) : (
          <>
            <div role="group" aria-label="Vista de operaciones"
              className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-surface p-1.5">
              {sections.map(({ id, label, count, icon: Icon }) => (
                <button key={id} type="button" aria-pressed={active === id}
                  onClick={() => setSection(id)}
                  className="flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-between sm:justify-center gap-1 rounded-xl px-1 py-2 text-xs font-medium text-text-muted transition-colors hover:text-foreground focus-visible:outline-primary aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm sm:flex-row sm:gap-2 sm:px-4 sm:py-3 sm:text-sm">
                  <Icon aria-hidden="true" className="hidden size-4 sm:block" />
                  <span className="my-auto">{label}</span>
                  <span className={active === id
                    ? 'rounded-full bg-primary-soft px-2 py-0.5 text-xs text-primary tabular-nums'
                    : 'px-2 py-0.5 text-xs tabular-nums'}>{count}</span>
                </button>
              ))}
            </div>
            {sections.find(item => item.id === active)?.count === 0 && (
              <p role="status" className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-text-muted">
                {active === 'positions' ? 'No tienes acciones en este mercado.' : 'No hay ventas registradas.'}
              </p>
            )}
            {active === 'positions' && <TradePositionList
              trades={positions}
              totalCost={remainingCost}
              displayCurrency={displayCurrency}
              usdMxnRate={usdMxnRate}
              onEdit={handleEdit}
              onDelete={setDeletingTrade}
              onSell={handleSell}
            />}

            {active === 'sales' && (
              <SaleList
                sales={saleHistory}
                trades={trades}
                onEdit={handleEditSale}
                onDelete={(trade, sale) => setDeletingSale({ trade, sale })}
              />
            )}
            {months && <TradingMonthlySummary months={months} currency={currency} />}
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
