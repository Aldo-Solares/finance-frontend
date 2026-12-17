// @/modules/trading/trade/components/trade-sale-projection-modal.tsx

'use client'

import { X } from 'lucide-react'
import { useMemo, useState } from 'react'

import type { Trade } from '@/modules/trading/trade/schemas/trade.schema'
import { DEFAULT_TRANSACTION_COMMISSION_RATE } from '@/modules/trading/trade/utils/trade-commission'
import { convertTradingAmount, type TradingCurrency } from '@/modules/trading/utils/currency-conversion'
import { MoneyInput } from '@/shared/inputs/money-input'
import { NumberInput } from '@/shared/inputs/number-input'
import { SearchableSelectInput } from '@/shared/inputs/searchable-select-input'

type TradeSaleProjectionModalProps = {
  trades: Trade[]
  displayCurrency: TradingCurrency
  usdMxnRate: number | null
  onClose: () => void
}

function money(value: number, currency: string) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export function TradeSaleProjectionModal({
  trades,
  displayCurrency,
  usdMxnRate,
  onClose,
}: TradeSaleProjectionModalProps) {
  const instruments = useMemo(() => {
    const byInstrument = new Map<number, Trade[]>()
    for (const trade of trades) {
      if (trade.remainingQuantity <= 0) continue
      byInstrument.set(trade.instrumentId, [
        ...(byInstrument.get(trade.instrumentId) ?? []),
        trade,
      ])
    }
    return [...byInstrument.values()].map((lots) => ({
      instrumentId: lots[0].instrumentId,
      symbol: lots[0].instrumentSymbol,
      name: lots[0].instrumentName,
      currency: lots[0].currency,
      currentPrice:
        lots.find((lot) => lot.currentPrice !== null)?.currentPrice ?? null,
      lots: [...lots].sort(
        (a, b) =>
          a.purchaseDate.localeCompare(b.purchaseDate) || a.tradeId - b.tradeId,
      ),
      availableQuantity: lots.reduce(
        (total, lot) => total + lot.remainingQuantity,
        0,
      ),
    }))
  }, [trades])

  const [instrumentId, setInstrumentId] = useState(
    instruments[0]?.instrumentId ?? 0,
  )
  const selected =
    instruments.find((item) => item.instrumentId === instrumentId) ??
    instruments[0]
  const [quantity, setQuantity] = useState(() =>
    String(instruments[0]?.availableQuantity ?? ''),
  )
  const [salePrice, setSalePrice] = useState(() =>
    String(instruments[0]?.currentPrice ?? ''),
  )
  const [commissionRate, setCommissionRate] = useState(
    String(DEFAULT_TRANSACTION_COMMISSION_RATE),
  )

  const selectedQuantity = Number(quantity)
  const selectedPrice = Number(salePrice)
  const parsedRate = Number(commissionRate)
  const valid =
    Boolean(selected) &&
    Number.isFinite(selectedQuantity) &&
    selectedQuantity > 0 &&
    selectedQuantity <= (selected?.availableQuantity ?? 0) &&
    Number.isFinite(selectedPrice) &&
    selectedPrice > 0 &&
    Number.isFinite(parsedRate) &&
    parsedRate >= 0

  const gross = valid ? selectedQuantity * selectedPrice : 0
  const commission = valid ? (gross * parsedRate) / 100 : 0
  const net = gross - commission
  let quantityForCost = valid ? selectedQuantity : 0
  let costBasis = 0
  for (const lot of selected?.lots ?? []) {
    if (quantityForCost <= 0) break
    const allocated = Math.min(quantityForCost, lot.remainingQuantity)
    costBasis += allocated * (lot.remainingCost / lot.remainingQuantity)
    quantityForCost -= allocated
  }
  const projectedProfit = net - costBasis
  const remainingQuantity = Math.max(
    0,
    (selected?.availableQuantity ?? 0) - (valid ? selectedQuantity : 0),
  )
  const currency = (selected?.currency ?? 'USD') as TradingCurrency
  const convertedNet = convertTradingAmount(net, currency, displayCurrency, usdMxnRate)
  const displayAmount = (amount: number) => {
    const converted = convertTradingAmount(amount, currency, displayCurrency, usdMxnRate)
    return money(converted ?? amount, converted === null ? currency : displayCurrency)
  }
  const options = instruments.map((item) => ({
    value: item.instrumentId,
    label: `${item.symbol} · ${item.name}`,
  }))

  const handleInstrumentChange = (value: string) => {
    const next = instruments.find((item) => item.instrumentId === Number(value))
    if (!next) return
    setInstrumentId(next.instrumentId)
    setQuantity(String(next.availableQuantity))
    setSalePrice(next.currentPrice === null ? '' : String(next.currentPrice))
  }

  const handleUseAll = () => {
    if (selected) setQuantity(String(selected.availableQuantity))
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="trade-sale-projection-title"
        className="select-scrollbar max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-background shadow-xl"
      >
        <header className="flex items-start justify-between border-b border-border px-6 py-5">
          <div>
            <h2
              id="trade-sale-projection-title"
              className="text-lg font-semibold text-foreground"
            >
              Proyección de venta
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Estima cuánto recibirías y tu resultado después de comisiones. No
              registra una venta.
            </p>
            {currency !== displayCurrency && (usdMxnRate === null || usdMxnRate <= 0) && (
              <p className="mt-2 text-xs text-text-muted">
                No hay un tipo de cambio guardado. La proyección se muestra en {currency}.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-lg text-text-muted transition hover:bg-surface"
            aria-label="Cerrar"
          >
            <X className="size-5" />
          </button>
        </header>

        <div className="space-y-5 p-6">
          <div>
            <label
              htmlFor="trade-projection-instrument"
              className="mb-2 block text-sm font-semibold text-foreground"
            >
              Instrumento
            </label>
            <SearchableSelectInput
              id="trade-projection-instrument"
              name="instrumentId"
              options={options}
              value={String(selected?.instrumentId ?? '')}
              onChange={handleInstrumentChange}
              placeholder="Seleccionar instrumento"
              searchPlaceholder="Buscar instrumento..."
              emptyMessage="No hay posiciones abiertas."
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="trade-projection-quantity"
                  className="text-sm font-semibold text-foreground"
                >
                  Acciones a vender
                </label>
                <button
                  type="button"
                  onClick={handleUseAll}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Vender todas
                </button>
              </div>
              <NumberInput
                id="trade-projection-quantity"
                name="quantity"
                min={0.00000001}
                max={selected?.availableQuantity}
                step={0.00000001}
                value={quantity}
                onChange={setQuantity}
              />
              <p className="mt-1.5 text-xs text-text-muted">
                Disponibles: {selected?.availableQuantity ?? 0}
              </p>
            </div>
            <div>
              <label
                htmlFor="trade-projection-price"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Precio por acción
              </label>
              <MoneyInput
                id="trade-projection-price"
                name="salePrice"
                min={0.00000001}
                step="0.00000001"
                value={salePrice}
                onChange={setSalePrice}
              />
              {selected?.currentPrice !== null &&
                selected?.currentPrice !== undefined && (
                  <p className="mt-1.5 text-xs text-text-muted">
                    Cotización actual: {money(selected.currentPrice, currency)}
                  </p>
                )}
            </div>
            <div>
              <label
                htmlFor="trade-projection-commission-rate"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Comisión estimada (%)
              </label>
              <NumberInput
                id="trade-projection-commission-rate"
                name="commissionRate"
                min={0}
                step="0.01"
                value={commissionRate}
                onChange={setCommissionRate}
              />
              <p className="mt-1.5 text-xs text-text-muted">
                Puedes ajustar la tasa para simular la tarifa de tu operación.
              </p>
            </div>
          </div>

          {!valid && (
            <p
              role="alert"
              className="rounded-xl border border-trading-warning/20 bg-trading-warning-soft px-4 py-3 text-sm text-trading-warning"
            >
              Ingresa una cantidad disponible, un precio mayor a cero y una
              comisión válida.
            </p>
          )}

          <div className="rounded-2xl border border-border bg-surface/50 p-4 sm:p-5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm font-medium text-text-muted">
                Recibirías neto
              </span>
              <strong className="text-xl tabular-nums text-foreground">
                {displayAmount(net)}
              </strong>
            </div>
            <dl className="mt-4 space-y-2 border-t border-border pt-3 text-sm">
              <ProjectionRow
                label="Venta bruta"
                value={displayAmount(gross)}
              />
              <ProjectionRow
                label="Comisión de venta estimada"
                value={`−${displayAmount(commission)}`}
              />
              <ProjectionRow
                label="Costo de compra (FIFO)"
                value={displayAmount(costBasis)}
              />
              <ProjectionRow
                label="Ganancia / pérdida estimada"
                value={`${projectedProfit >= 0 ? '+' : '−'}${displayAmount(Math.abs(projectedProfit))}`}
                strong
                className={
                  projectedProfit >= 0
                    ? 'text-trading-positive'
                    : 'text-trading-negative'
                }
              />
              <ProjectionRow
                label="Quedarían"
                value={`${new Intl.NumberFormat('es-MX', { maximumFractionDigits: 8 }).format(remainingQuantity)} acciones`}
              />
            </dl>
          </div>
          <p className="text-xs leading-relaxed text-text-muted">
            La ganancia estima el costo de las compras en orden FIFO e incluye
            las comisiones de compra asignadas a esos lotes. La comisión de
            venta se estima con la tasa indicada.
          </p>
        </div>
      </section>
    </div>
  )
}

function ProjectionRow({
  label,
  value,
  strong = false,
  className = '',
}: {
  label: string
  value: string
  strong?: boolean
  className?: string
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt
        className={strong ? 'font-semibold text-foreground' : 'text-text-muted'}
      >
        {label}
      </dt>
      <dd
        className={`text-right tabular-nums ${strong ? 'font-semibold' : ''} ${className}`}
      >
        {value}
      </dd>
    </div>
  )
}
