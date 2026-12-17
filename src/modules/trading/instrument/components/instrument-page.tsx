// @/modules/trading/instrument/components/instrument-page.tsx
'use client'

import { ChartCandlestick, RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  deleteInstrumentAction,
  refreshAllInstrumentPricesAction,
  refreshInstrumentPriceAction,
  refreshUsdMxnRateAction,
} from '@/modules/trading/instrument/actions/instrument.actions'
import { InstrumentCreateFormModal } from '@/modules/trading/instrument/components/instrument-create-form-modal'
import { InstrumentEditFormModal } from '@/modules/trading/instrument/components/instrument-edit-form-modal'
import { InstrumentList } from '@/modules/trading/instrument/components/instrument-list'
import type { ExchangeRate, Instrument } from '@/modules/trading/instrument/schemas/instrument.schema'
import { AdminCatalogPage } from '@/shared/admin/admin-catalog-page'

type InstrumentPageProps = {
  instruments: Instrument[]
  enabledMarkets: ('US' | 'MX')[]
  exchangeRate: ExchangeRate
}

function formatExchangeRate(rate: number) {
  return new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  }).format(rate)
}

export const InstrumentPage = ({ instruments, enabledMarkets, exchangeRate: initialExchangeRate }: InstrumentPageProps) => {
  const router = useRouter()
  const [refreshingAll, setRefreshingAll] = useState(false)
  const [refreshingInstrumentId, setRefreshingInstrumentId] = useState<
    number | null
  >(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [exchangeRate, setExchangeRate] = useState(initialExchangeRate)
  const [refreshingExchangeRate, setRefreshingExchangeRate] = useState(false)

  const handleRefreshExchangeRate = async () => {
    setRefreshingExchangeRate(true)
    setNotice(null)
    try {
      const updatedRate = await refreshUsdMxnRateAction()
      setExchangeRate(updatedRate)
      const pesosPerDollar = formatExchangeRate(Number(updatedRate.rate))
      setNotice(`Tipo de cambio actualizado: 1 USD = ${pesosPerDollar} MXN.`)
      router.refresh()
    } catch {
      setNotice('No fue posible cargar el tipo de cambio desde fxratesapi.com.')
    } finally {
      setRefreshingExchangeRate(false)
    }
  }

  const handleRefreshAll = async () => {
    setRefreshingAll(true)
    setNotice(null)
    try {
      const count = await refreshAllInstrumentPricesAction()
      setNotice(
        count > 0
          ? `Se actualizaron ${count} precios del catálogo.`
          : 'No se actualizó ningún precio. Verifica TWELVE_DATA_API_KEY y la cobertura de los instrumentos.',
      )
      router.refresh()
    } catch {
      setNotice(
        'No fue posible actualizar los precios. Revisa la API key y la respuesta de Twelve Data.',
      )
    } finally {
      setRefreshingAll(false)
    }
  }

  const handleRefreshInstrument = async (instrument: Instrument) => {
    setRefreshingInstrumentId(instrument.instrumentId)
    setNotice(null)
    try {
      const updated = await refreshInstrumentPriceAction(
        instrument.instrumentId,
      )
      setNotice(
        updated.currentPrice === null
          ? `No se recibió una cotización para ${instrument.symbol}.`
          : `Precio de ${instrument.symbol} actualizado correctamente.`,
      )
      router.refresh()
    } catch {
      setNotice(
        `No fue posible actualizar ${instrument.symbol}. Verifica la API key y la cobertura del instrumento.`,
      )
    } finally {
      setRefreshingInstrumentId(null)
    }
  }

  return (
    <AdminCatalogPage
      title="Instrumentos"
      description="Administra los instrumentos disponibles para registrar y consultar tus operaciones de trading."
      createLabel="Nuevo instrumento"
      createDisabled={enabledMarkets.length === 0}
      items={instruments}
      notice={notice}
      headerActions={[
        {
          label: refreshingExchangeRate
            ? 'Cargando USD/MXN…'
            : exchangeRate.rate === null
              ? 'Cargar USD/MXN'
              : `Actualizar USD/MXN · ${formatExchangeRate(exchangeRate.rate)}`,
          icon: RefreshCw,
          variant: 'secondary',
          disabled: refreshingExchangeRate || refreshingAll || refreshingInstrumentId !== null,
          onClick: handleRefreshExchangeRate,
        },
        {
          label: refreshingAll ? 'Actualizando catálogo…' : 'Actualizar todos',
          icon: RefreshCw,
          variant: 'secondary',
          disabled:
            refreshingAll ||
            refreshingInstrumentId !== null ||
            instruments.length === 0,
          onClick: handleRefreshAll,
        },
      ]}
      metrics={[
        {
          icon: ChartCandlestick,
          label: 'Instrumentos disponibles',
          value: instruments.length,
        },
        {
          icon: ChartCandlestick,
          label: 'Mercado USA',
          value: instruments.filter((item) => item.market === 'US').length,
        },
        {
          icon: ChartCandlestick,
          label: 'Mercado México',
          value: instruments.filter((item) => item.market === 'MX').length,
        },
      ]}
      emptyIcon={ChartCandlestick}
      emptyTitle="No hay instrumentos"
      emptyDescription="Agrega los instrumentos financieros que utilizarás para registrar tus operaciones."
      deleteTitle="Eliminar instrumento"
      getDeleteDescription={(instrument) =>
        `¿Estás seguro de que deseas eliminar ${instrument.symbol}? Esta acción no se puede deshacer.`
      }
      onDelete={async (instrument) => {
        await deleteInstrumentAction(instrument.instrumentId)
      }}
      renderItems={({ onEdit, onDelete }) => (
        <InstrumentList
          instruments={instruments}
          onEdit={onEdit}
          onDelete={onDelete}
          onRefreshPrice={handleRefreshInstrument}
          refreshingInstrumentId={refreshingInstrumentId}
          refreshingAll={refreshingAll}
        />
      )}
      renderCreateDialog={(onClose) => (
        <InstrumentCreateFormModal onClose={onClose} enabledMarkets={enabledMarkets} />
      )}
      renderEditDialog={(instrument, onClose) => (
        <InstrumentEditFormModal
          key={instrument.instrumentId}
          instrument={instrument}
          enabledMarkets={enabledMarkets}
          onClose={onClose}
        />
      )}
    />
  )
}
