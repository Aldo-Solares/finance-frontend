// @/modules/trading/trade/components/trade-edit-modal.tsx

'use client'

import { X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { type FormEvent, useMemo, useState } from 'react'

import { normalizeRequiredNumber } from '@/core/utils/form-data'
import type { Instrument } from '@/modules/trading/instrument/schemas/instrument.schema'
import { updateTradeAction } from '@/modules/trading/trade/actions/trade.actions'
import type { Trade } from '@/modules/trading/trade/schemas/trade.schema'
import { DEFAULT_TRANSACTION_COMMISSION_RATE } from '@/modules/trading/trade/utils/trade-commission'
import { DateInput } from '@/shared/inputs/date-input'
import { NumberInput } from '@/shared/inputs/number-input'
import { MoneyInput } from '@/shared/inputs/money-input'
import { SearchableSelectInput } from '@/shared/inputs/searchable-select-input'

type TradeEditModalProps = {
  instruments: Instrument[]
  trade: Trade
  onClose: () => void
}

function calculateCommission(quantity: string, price: string) {
  const parsedQuantity = Number(quantity)
  const parsedPrice = Number(price)

  if (
    !Number.isFinite(parsedQuantity) ||
    !Number.isFinite(parsedPrice) ||
    parsedQuantity <= 0 ||
    parsedPrice <= 0
  ) {
    return ''
  }

  return (parsedQuantity * parsedPrice * (DEFAULT_TRANSACTION_COMMISSION_RATE / 100)).toFixed(8)
}

export function TradeEditModal({
  instruments,
  trade,
  onClose,
}: TradeEditModalProps) {
  const router = useRouter()

  const [instrumentId, setInstrumentId] = useState(trade.instrumentId)

  const [quantity, setQuantity] = useState(trade.quantity.toString())

  const [purchasePricePerShare, setPurchasePricePerShare] = useState(
    trade.purchasePricePerShare.toString(),
  )

  const [purchaseCommission, setPurchaseCommission] = useState(
    trade.purchaseCommission.toString(),
  )

  const [purchaseDate, setPurchaseDate] = useState(trade.purchaseDate)

  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const compatibleInstruments = useMemo(() => {
    return instruments.filter((instrument) => instrument.market === trade.market)
  }, [instruments, trade.market])

  const updateCalculatedCommission = (
    nextQuantity: string,
    nextPrice: string,
  ) => {
    setPurchaseCommission(
      calculateCommission(nextQuantity, nextPrice),
    )
  }

  const handleQuantityChange = (value: string) => {
    setQuantity(value)

    updateCalculatedCommission(value, purchasePricePerShare)
  }

  const handlePriceChange = (value: string) => {
    setPurchasePricePerShare(value)

    updateCalculatedCommission(quantity, value)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setPending(true)
    setError(null)

    try {
      const result = await updateTradeAction(trade.tradeId, {
        instrumentId,
        quantity: normalizeRequiredNumber(quantity),
        purchasePricePerShare: normalizeRequiredNumber(purchasePricePerShare),
        purchaseCommission: normalizeRequiredNumber(purchaseCommission),
        purchaseDate,
      })

      if (!result.success) {
        setError(result.message ?? 'No fue posible actualizar la compra.')

        return
      }

      onClose()
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  const instrumentOptions = compatibleInstruments.map((instrument) => ({
    value: instrument.instrumentId,
    label: `${instrument.symbol} · ${instrument.name}`,
  }))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4">
      <div className="select-scrollbar max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-background shadow-xl">
        <div className="flex items-start justify-between border-b border-border px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Editar compra
            </h2>

            <p className="mt-1 text-sm text-text-muted">
              Modifica los datos de esta compra.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            aria-label="Cerrar"
            className="flex size-9 items-center justify-center rounded-lg text-text-muted transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="size-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label
              htmlFor="trade-edit-instrument"
              className="mb-2 block text-sm font-semibold text-foreground"
            >
              Instrumento
            </label>

            <SearchableSelectInput
              id="trade-edit-instrument"
              name="trade-instrument"
              options={instrumentOptions}
              value={instrumentId ? String(instrumentId) : ''}
              onChange={(value) => setInstrumentId(Number(value))}
              placeholder="Seleccionar instrumento..."
              searchPlaceholder="Buscar instrumento..."
              emptyMessage="No hay instrumentos registrados para este mercado."
              disabled={pending || compatibleInstruments.length === 0}
              required
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="trade-edit-quantity"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Cantidad
              </label>

              <NumberInput
                id="trade-edit-quantity"
                name="quantity"
                min={0.00000001}
                step={0.00000001}
                value={quantity}
                onChange={handleQuantityChange}
                disabled={pending}
                required
              />
            </div>

            <div>
              <label
                htmlFor="trade-edit-unit-price"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Precio de compra por acción
              </label>

              <MoneyInput
                id="trade-edit-unit-price"
                name="purchasePricePerShare"
                min={0.00000001}
                step={0.00000001}
                value={purchasePricePerShare}
                onChange={handlePriceChange}
                disabled={pending}
                required
              />
            </div>
          </div>

          <div className="max-w-md">
            <div>
              <label
                htmlFor="trade-edit-commission"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Comisión pagada
              </label>

              <MoneyInput
                id="trade-edit-commission"
                name="purchaseCommission"
                min={0}
                step={0.00000001}
                value={purchaseCommission}
                onChange={setPurchaseCommission}
                disabled={pending}
                required
              />

              <p className="mt-2 text-xs text-text-muted">
                Estimada al {DEFAULT_TRANSACTION_COMMISSION_RATE}% del valor de compra; ajusta el importe al que cobró GBM.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="trade-edit-date"
              className="mb-2 block text-sm font-semibold text-foreground"
            >
              Fecha de compra
            </label>

            <DateInput
              id="trade-edit-date"
              name="purchaseDate"
              value={purchaseDate}
              onChange={setPurchaseDate}
              disabled={pending}
            />
          </div>

          {error && (
            <p className="rounded-lg bg-primary-soft px-3 py-2 text-sm text-primary">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={pending}
              className="h-10 rounded-lg border border-border px-4 text-sm font-medium text-foreground transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={
                pending ||
                instrumentId === 0 ||
                compatibleInstruments.length === 0
              }
              className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
