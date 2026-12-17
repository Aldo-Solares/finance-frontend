// @/modules/trading/trade-sale/components/trade-sale-create-modal.tsx

'use client'

import { X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { normalizeRequiredNumber } from '@/core/utils/form-data'
import { createTradeSaleAction } from '@/modules/trading/trade-sale/actions/trade-sale.actions'
import { DEFAULT_TRANSACTION_COMMISSION_RATE } from '@/modules/trading/trade/utils/trade-commission'
import type { Trade } from '@/modules/trading/trade/schemas/trade.schema'
import { DateInput, getMexicoCityDateInputValue } from '@/shared/inputs/date-input'
import { NumberInput } from '@/shared/inputs/number-input'
import { MoneyInput } from '@/shared/inputs/money-input'

type TradeSaleCreateModalProps = {
  trade: Trade
  availableQuantity: number
  onClose: () => void
}

function calculateCommission(quantity: string, price: string, rate: string) {
  const parsedQuantity = Number(quantity)
  const parsedPrice = Number(price)
  const parsedRate = Number(rate)

  if (
    !Number.isFinite(parsedQuantity) ||
    !Number.isFinite(parsedPrice) ||
    !Number.isFinite(parsedRate) ||
    parsedQuantity <= 0 ||
    parsedPrice <= 0 ||
    parsedRate < 0
  ) {
    return ''
  }

  return (parsedQuantity * parsedPrice * (parsedRate / 100)).toFixed(8)
}

export function TradeSaleCreateModal({
  trade,
  availableQuantity,
  onClose,
}: TradeSaleCreateModalProps) {
  const router = useRouter()

  const [quantity, setQuantity] = useState('')
  const [salePrice, setSalePrice] = useState('')
  const [commissionRate, setCommissionRate] = useState(
    String(DEFAULT_TRANSACTION_COMMISSION_RATE),
  )
  const [commission, setCommission] = useState('')
  const [saleDate, setSaleDate] = useState('')

  useEffect(() => {
    setSaleDate(getMexicoCityDateInputValue())
  }, [])
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateCalculatedCommission = (
    nextQuantity: string,
    nextPrice: string,
    nextRate: string,
  ) => {
    setCommission(calculateCommission(nextQuantity, nextPrice, nextRate))
  }

  const handleQuantityChange = (value: string) => {
    setQuantity(value)

    updateCalculatedCommission(value, salePrice, commissionRate)
  }

  const handlePriceChange = (value: string) => {
    setSalePrice(value)

    updateCalculatedCommission(quantity, value, commissionRate)
  }

  const handleCommissionRateChange = (value: string) => {
    setCommissionRate(value)

    updateCalculatedCommission(quantity, salePrice, value)
  }

  const handleMaxQuantity = () => {
    const value = availableQuantity.toString()

    setQuantity(value)

    updateCalculatedCommission(value, salePrice, commissionRate)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (Number(quantity) > availableQuantity + 0.00000001) {
      setError(
        `Solo tienes ${availableQuantity} acciones disponibles para vender.`,
      )
      return
    }

    setPending(true)
    setError(null)

    try {
      const result = await createTradeSaleAction({
        instrumentId: trade.instrumentId,
        quantity: normalizeRequiredNumber(quantity),
        salePrice: normalizeRequiredNumber(salePrice),
        commission: normalizeRequiredNumber(commission),
        commissionRate: normalizeRequiredNumber(commissionRate),
        saleDate,
      })

      if (!result.success) {
        setError(result.message ?? 'No fue posible registrar la venta.')

        return
      }

      onClose()
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4">
      <div className="select-scrollbar max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-background shadow-xl">
        <div className="flex items-start justify-between border-b border-border px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Registrar venta
            </h2>

            <p className="mt-1 text-sm text-text-muted">
              {trade.instrumentSymbol} · {availableQuantity} disponibles en
              total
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
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="trade-sale-create-quantity"
                className="block text-sm font-semibold text-foreground"
              >
                Cantidad a vender
              </label>

              <button
                type="button"
                onClick={handleMaxQuantity}
                disabled={pending}
                className="text-xs font-medium text-text-muted transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                Máximo
              </button>
            </div>

            <NumberInput
              id="trade-sale-create-quantity"
              name="quantity"
              min={0.00000001}
              max={availableQuantity}
              step={0.00000001}
              value={quantity}
              onChange={handleQuantityChange}
              required
              disabled={pending}
            />

            <p className="mt-2 text-xs text-text-muted">
              Disponible: {availableQuantity}. La venta se asignará primero a
              las compras más antiguas.
            </p>
          </div>

          <div>
            <label
              htmlFor="trade-sale-create-price"
              className="mb-2 block text-sm font-semibold text-foreground"
            >
              Precio de venta
            </label>

            <MoneyInput
              id="trade-sale-create-price"
              name="salePrice"
              min={0.00000001}
              step={0.00000001}
              value={salePrice}
              onChange={handlePriceChange}
              required
              disabled={pending}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="trade-sale-create-commission"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Comisión
              </label>

              <MoneyInput
                id="trade-sale-create-commission"
                name="commission"
                min={0}
                step={0.00000001}
                value={commission}
                onChange={setCommission}
                required
                disabled={pending}
              />

              <p className="mt-2 text-xs text-text-muted">
                Se calcula automáticamente, pero puedes corregirla.
              </p>
            </div>

            <div>
              <label
                htmlFor="trade-sale-create-commission-rate"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Comisión %
              </label>

              <NumberInput
                id="trade-sale-create-commission-rate"
                name="commissionRate"
                min={0}
                step={0.0001}
                value={commissionRate}
                onChange={handleCommissionRateChange}
                required
                disabled={pending}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="trade-sale-create-date"
              className="mb-2 block text-sm font-semibold text-foreground"
            >
              Fecha de venta
            </label>

            <DateInput
              id="trade-sale-create-date"
              name="saleDate"
              value={saleDate}
              onChange={setSaleDate}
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
              disabled={pending}
              className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? 'Guardando...' : 'Registrar venta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
