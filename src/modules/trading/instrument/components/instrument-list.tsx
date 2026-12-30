// @/modules/trading/instrument/components/instrument-list.tsx
import { formatTradingMoney } from '@/shared/utils/number-format'
import { ChartCandlestick, RefreshCw } from 'lucide-react'

import type { Instrument } from '@/modules/trading/instrument/schemas/instrument.schema'
import { AdminCatalogGrid } from '@/shared/admin/admin-catalog-grid'
import { AdminCatalogItem } from '@/shared/admin/admin-catalog-item'

type InstrumentListProps = {
  instruments: Instrument[]
  onEdit: (instrument: Instrument) => void
  onDelete: (instrument: Instrument) => void
  onRefreshPrice: (instrument: Instrument) => void
  refreshingInstrumentId: number | null
  refreshingAll: boolean
}

export const InstrumentList = ({
  instruments,
  onEdit,
  onDelete,
  onRefreshPrice,
  refreshingInstrumentId,
  refreshingAll,
}: InstrumentListProps) => {
  return (
    <AdminCatalogGrid variant="records">
      {instruments.map((instrument) => {
        return (
          <AdminCatalogItem
            key={instrument.instrumentId}
            layout="record"
            icon={ChartCandlestick}
            image={instrument.imagePath ? { src: instrument.imagePath, alt: instrument.name } : undefined}
            title={instrument.symbol}
            subtitle={instrument.name}
            details={
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-text-muted">{instrument.market === 'US' ? 'USA' : 'México'} · Precio actual</p>
                  <p className="mt-1 wrap-anywhere text-base font-semibold tabular-nums text-foreground">
                    {instrument.currentPrice === null
                      ? 'Sin cotización'
                      : formatTradingMoney(instrument.currentPrice, instrument.currency)}
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => onRefreshPrice(instrument)}
                    disabled={refreshingAll || refreshingInstrumentId !== null}
                    aria-label={'Actualizar precio de ' + instrument.symbol}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-primary/15 bg-primary-soft px-2.5 text-xs font-medium text-primary transition hover:border-primary/30 hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RefreshCw className={['size-3.5', refreshingInstrumentId === instrument.instrumentId ? 'animate-spin' : ''].join(' ')} aria-hidden="true" />
                    <span className="text-xs">{refreshingInstrumentId === instrument.instrumentId ? 'Actualizando…' : 'Actualizar precio'}</span>
                  </button>
                </div>
              </div>
            }
            editLabel={`Editar ${instrument.symbol}`}
            deleteLabel={`Eliminar ${instrument.symbol}`}
            onEdit={() => onEdit(instrument)}
            onDelete={() => onDelete(instrument)}
          />
        )
      })}
    </AdminCatalogGrid>
  )
}
