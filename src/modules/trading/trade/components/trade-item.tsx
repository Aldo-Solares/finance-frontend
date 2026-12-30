'use client'

import { ArrowDownRight, ArrowUpRight, ChevronDown } from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'

import { useUserSettings } from '@/modules/user/providers/user-settings-provider'
import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import { RecordActionsComponent } from '@/shared/components/record-actions.component'
import { formatCalendarDate } from '@/shared/utils/date-format'
import { formatQuantity, formatTradingMoney } from '@/shared/utils/number-format'

type TradeItemProps = {
  symbol: string
  imagePath?: string | null
  date: string
  quantity: number
  currency: string
  purchasePrice: number | null
  salePrice: number | null
  averaged: boolean
  profit: number
  breakdown: [label: string, value: number][]
  children?: ReactNode
  onEdit: () => void
  onDelete: () => void
}

export const recordGrid = [
  'items-center gap-x-3 gap-y-3 px-4 sm:px-5',
  'grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_1rem]',
  'lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.25fr)_1rem]',
].join(' ')

export function TradeItem({
  symbol, imagePath, date, quantity, currency, purchasePrice, salePrice, averaged, profit,
  breakdown, children, onEdit, onDelete,
}: TradeItemProps) {
  const money = (value: number) => formatTradingMoney(value, currency)
  const { userSettings } = useUserSettings()
  const sign = userSettings.hideAmounts ? 0 : Math.sign(profit)
  const tone = sign > 0
    ? 'bg-trading-positive-soft text-trading-positive'
    : sign < 0 ? 'bg-trading-negative-soft text-trading-negative' : 'bg-surface text-foreground'
  const actionLabel = `venta de ${symbol} del ${formatCalendarDate(date)}`

  return (
    <details className="group">
      <summary className={recordGrid + ' grid cursor-pointer list-none py-4 transition-colors hover:bg-surface/70 focus-visible:outline-primary focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden'}>
        <div className="col-span-2 flex min-w-0 items-center gap-2.5 lg:col-span-1">
          <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-surface text-xs font-semibold text-foreground">
            {imagePath
              ? <Image src={imagePath} alt="" fill sizes="36px" className="object-contain p-1" />
              : symbol.slice(0, 2)}
          </span>
          <div className="min-w-0">
            <h3 className="wrap-anywhere text-sm font-semibold text-foreground">{symbol}</h3>
            <time dateTime={date} className="mt-0.5 block whitespace-nowrap text-xs text-text-muted">{formatCalendarDate(date)}</time>
          </div>
        </div>
        {(['compra', 'venta'] as const).map(side => {
          const price = side === 'compra' ? purchasePrice : salePrice
          const average = averaged && side === 'compra' && price !== null
          return (
            <div key={side} className={'min-w-0 wrap-anywhere text-sm font-medium tabular-nums lg:col-auto lg:text-right ' + (side === 'compra' ? 'col-start-1' : 'col-span-2 text-right')}>
              <span className="mb-1 block text-xs font-normal text-text-muted lg:hidden">
                {side === 'compra' ? 'Compra por acción' : 'Venta por acción'}
              </span>
              <PrivateAmount>{price === null ? 'Sin precio' : money(price)}</PrivateAmount>
              {average && <span className="mt-0.5 block text-[11px] font-normal text-text-muted">Promedio</span>}
            </div>
          )
        })}
        <div className="col-start-1 min-w-0 wrap-anywhere text-sm font-medium tabular-nums lg:col-auto lg:text-right">
          <span className="mb-1 block text-xs font-normal text-text-muted lg:hidden">Acciones vendidas</span>
          <PrivateAmount>{formatQuantity(quantity)}</PrivateAmount>
        </div>
        <div className="col-span-2 min-w-0 text-right lg:col-auto">
          <span className="mb-1 block text-xs text-text-muted lg:hidden">Ganancia o pérdida</span>
          <span className={'inline-flex max-w-full items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold tabular-nums ' + tone}>
            {sign > 0 && <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />}
            {sign < 0 && <ArrowDownRight className="size-4 shrink-0" aria-hidden="true" />}
            <span className="min-w-0 wrap-anywhere">
              <PrivateAmount>{(profit > 0 ? '+' : '') + money(profit)}</PrivateAmount>
            </span>
          </span>
        </div>
        <ChevronDown className="col-start-3 row-start-1 size-4 text-text-muted transition-transform group-open:rotate-180 lg:col-start-6" aria-hidden="true" />
      </summary>
      <div className="border-t border-border bg-surface/60 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold">Detalle de la venta</h4>
          <RecordActionsComponent
            hideNotes
            editLabel={'Editar ' + actionLabel}
            deleteLabel={'Eliminar ' + actionLabel}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
        <dl className="mt-3 grid gap-3 sm:grid-cols-3">
          {breakdown.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-3 sm:block">
              <dt className="text-xs text-text-muted">{label}</dt>
              <dd className="wrap-anywhere text-right text-sm font-medium tabular-nums sm:mt-1 sm:text-left">
                <PrivateAmount>{money(value)}</PrivateAmount>
              </dd>
            </div>
          ))}
        </dl>
        {children}
      </div>
    </details>
  )
}
