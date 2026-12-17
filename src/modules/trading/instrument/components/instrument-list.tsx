// @/modules/trading/instrument/components/instrument-list.tsx
import { ChartCandlestick, RefreshCw } from 'lucide-react'

import type { Instrument } from '@/modules/trading/instrument/schemas/instrument.schema'
import { formatDisplayDateTime } from '@/shared/utils/date-format'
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
    <AdminCatalogGrid>
      {instruments.map((instrument) => {
        return (
          <AdminCatalogItem
            key={instrument.instrumentId}
            icon={ChartCandlestick}
            image={instrument.imagePath ? { src: instrument.imagePath, alt: instrument.name, variant: 'square' } : undefined}
            title={instrument.symbol}
            subtitle={instrument.name}
            details={
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-text-muted">Mercado · Moneda</p>
                  <p className="mt-1 text-sm font-semibold text-foreground">{instrument.market === 'US' ? 'USA · USD' : 'México · MXN'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-text-muted">Precio actual</p>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-foreground">
                    {instrument.currentPrice === null
                      ? 'Sin cotización'
                      : new Intl.NumberFormat('es-MX', { style: 'currency', currency: instrument.currency }).format(instrument.currentPrice)}
                  </p>
                </div>
                {instrument.priceUpdatedAt && (
                  <p className="col-span-2 text-[11px] text-text-muted">
                    Actualizado {formatDisplayDateTime(instrument.priceUpdatedAt, 'medium')}
                  </p>
                )}
                <div className="col-span-2 flex justify-end border-t border-border pt-3">
                  <button
                    type="button"
                    onClick={() => onRefreshPrice(instrument)}
                    disabled={refreshingAll || refreshingInstrumentId !== null}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-primary/15 bg-primary-soft px-2.5 text-xs font-medium text-primary transition hover:border-primary/30 hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RefreshCw className={['size-3.5', refreshingInstrumentId === instrument.instrumentId ? 'animate-spin' : ''].join(' ')} aria-hidden="true" />
                    {refreshingInstrumentId === instrument.instrumentId ? 'Actualizando…' : 'Actualizar precio'}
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
