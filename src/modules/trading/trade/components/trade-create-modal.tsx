// @/modules/trading/trade/components/trade-create-modal.tsx

'use client'

import { X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { type FormEvent, useEffect, useMemo, useState } from 'react'

import { normalizeRequiredNumber } from '@/core/utils/form-data'
import type { Instrument } from '@/modules/trading/instrument/schemas/instrument.schema'
import { createTradeAction } from '@/modules/trading/trade/actions/trade.actions'
import { DEFAULT_TRANSACTION_COMMISSION_RATE } from '@/modules/trading/trade/utils/trade-commission'
import {
  DateInput,
  getMexicoCityDateInputValue,
} from '@/shared/inputs/date-input'
import { NumberInput } from '@/shared/inputs/number-input'
import { MoneyInput } from '@/shared/inputs/money-input'
import { SearchableSelectInput } from '@/shared/inputs/searchable-select-input'

type TradeCreateModalProps = {
  market: 'US' | 'MX'
  instruments: Instrument[]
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

export function TradeCreateModal({
  market,
  instruments,
  onClose,
}: TradeCreateModalProps) {
  const router = useRouter()

  const compatibleInstruments = useMemo(() => instruments.filter((item) => item.market === market), [instruments, market])

  const [instrumentId, setInstrumentId] = useState(
    compatibleInstruments[0]?.instrumentId ?? 0,
  )

  const [quantity, setQuantity] = useState('')
  const [purchasePricePerShare, setPurchasePricePerShare] = useState('')
  const [purchaseCommission, setPurchaseCommission] = useState('')
  const [purchaseDate, setPurchaseDate] = useState('')

  useEffect(() => {
    setPurchaseDate(getMexicoCityDateInputValue())
  }, [])

  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
      const result = await createTradeAction({
        instrumentId,
        quantity: normalizeRequiredNumber(quantity),
        purchasePricePerShare: normalizeRequiredNumber(purchasePricePerShare),
        purchaseCommission: normalizeRequiredNumber(purchaseCommission),
        purchaseDate,
      })

      if (!result.success) {
        setError(result.message ?? 'No fue posible registrar la compra.')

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
              Nueva compra
            </h2>

            <p className="mt-1 text-sm text-text-muted">
              Registra la compra inicial de una posición.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="flex size-9 items-center justify-center rounded-lg text-text-muted transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Cerrar"
          >
            <X className="size-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label
              htmlFor="trade-create-instrument"
              className="mb-2 block text-sm font-semibold text-foreground"
            >
              Instrumento
            </label>

            <SearchableSelectInput
              id="trade-create-instrument"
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
                htmlFor="trade-create-quantity"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Cantidad
              </label>

              <NumberInput
                id="trade-create-quantity"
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
                htmlFor="trade-create-unit-price"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Precio de compra por acción
              </label>

              <MoneyInput
                id="trade-create-unit-price"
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
                htmlFor="trade-create-commission"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Comisión pagada
              </label>

              <MoneyInput
                id="trade-create-commission"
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
              htmlFor="trade-create-date"
              className="mb-2 block text-sm font-semibold text-foreground"
            >
              Fecha de compra
            </label>

            <DateInput
              id="trade-create-date"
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
              {pending ? 'Guardando...' : 'Registrar compra'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
