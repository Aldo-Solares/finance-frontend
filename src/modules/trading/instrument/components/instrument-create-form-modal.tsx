'use client'

import { FormWindow } from '@/shared/modals/form-window.component'
import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createInstrumentAction } from '@/modules/trading/instrument/actions/instrument.actions'

export function InstrumentCreateFormModal({ onClose, enabledMarkets }: { onClose: () => void; enabledMarkets: ('US' | 'MX')[] }) {
  const router = useRouter()
  const [market, setMarket] = useState<'US'|'MX'>(enabledMarkets.includes('US') ? 'US' : enabledMarkets[0] ?? 'US')
  const [symbol, setSymbol] = useState('')
  const [name, setName] = useState('')
  const [imagePath, setImagePath] = useState('')
  const [error, setError] = useState<string|null>(null)
  const [pending, setPending] = useState(false)
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setPending(true); setError(null)
    try { const result = await createInstrumentAction({ market, symbol: symbol.trim().toUpperCase(), name: name.trim(), imagePath: imagePath.trim() || null }); if (!result.success) { setError(result.message ?? 'No se pudo guardar'); return } onClose(); router.refresh() }
    finally { setPending(false) }
  }
  return <FormWindow title="Nuevo instrumento" description="Agrega un instrumento al catálogo." mode="create" onClose={onClose}>
    <form onSubmit={submit} className="space-y-4 p-5 sm:p-7">
    <label className="block text-sm font-semibold text-foreground">Mercado <span className="text-trading-negative" aria-hidden="true">*</span><select required value={market} onChange={e=>setMarket(e.target.value as 'US'|'MX')} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3">{enabledMarkets.map((enabledMarket) => <option key={enabledMarket} value={enabledMarket}>{enabledMarket === 'US' ? 'USA · USD' : 'México · MXN'}</option>)}</select></label><label className="block text-sm font-semibold text-foreground">Ticker <span className="text-trading-negative" aria-hidden="true">*</span><input required value={symbol} onChange={e=>setSymbol(e.target.value.toUpperCase())} className="mt-1 h-11 w-full rounded-xl border border-border px-3" /></label><label className="block text-sm font-semibold text-foreground">Nombre <span className="text-trading-negative" aria-hidden="true">*</span><input required value={name} onChange={e=>setName(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-border px-3" /></label><label className="block text-sm font-semibold text-foreground">Ruta de imagen<input value={imagePath} onChange={e=>setImagePath(e.target.value)} placeholder="/images/instruments/NVDA.png" className="mt-1 h-11 w-full rounded-xl border border-border px-3" /></label>{error&&<p className="text-sm text-primary">{error}</p>}<div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-xl border px-4 py-2">Cancelar</button><button disabled={pending} className="rounded-xl bg-primary px-4 py-2 text-white">{pending?'Guardando…':'Guardar'}</button></div></form>
    </FormWindow>
}
