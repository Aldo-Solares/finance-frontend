// @/modules/user/components/payment-reminders.component.tsx
'use client'

import Link from 'next/link'
import { Bell } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getPaymentRemindersAction } from '@/modules/user/actions/payment-reminders.actions'

type Reminder = { statementId: number; cardName: string; paymentDate: string; daysUntilPayment: number }

export function PaymentReminders() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Reminder[]>([])
  const [failed, setFailed] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let active = true
    const refresh = async () => {
      try {
        const result = await getPaymentRemindersAction()
        if (active) { setItems(result); setFailed(false) }
      } catch {
        if (active) setFailed(true)
      }
    }
    void refresh()
    const interval = window.setInterval(refresh, 60 * 60 * 1000)
    const onFocus = () => { void refresh() }
    window.addEventListener('focus', onFocus)
    return () => { active = false; clearInterval(interval); window.removeEventListener('focus', onFocus) }
  }, [])
  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label="Avisos de pago" aria-expanded={open} onClick={() => setOpen(!open)}
        className="relative flex size-10 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white">
        <Bell className="size-5" />
        {items.length > 0 && <span className="absolute right-1 top-1 size-2.5 rounded-full bg-primary" />}
      </button>
      {open && <div className="absolute -right-12 top-full z-50 mt-3 w-72 max-w-[calc(100vw-2rem)] sm:right-0 rounded-2xl border border-border bg-background p-3 text-foreground shadow-xl">
        <p className="px-2 py-2 text-sm font-semibold">Avisos de pago</p>
        {failed ? <p className="px-2 py-3 text-xs text-text-muted">No fue posible cargar los avisos.</p> :
          items.length === 0 ? <p className="px-2 py-3 text-xs text-text-muted">No hay pagos próximos o vencidos para mostrar.</p> :
          items.map(item => <Link key={item.statementId} href={`/debts/statement/${item.statementId}`}
            onClick={() => setOpen(false)} className="block rounded-lg px-2 py-2 hover:bg-surface">
            <span className="block text-sm font-medium">{item.cardName}</span>
            <span className="text-xs text-text-muted">{item.daysUntilPayment < 0
              ? `Venció hace ${-item.daysUntilPayment} día(s)`
              : item.daysUntilPayment === 0 ? 'Vence hoy' : `Vence en ${item.daysUntilPayment} día(s)`} · {item.paymentDate}</span>
          </Link>)}
      </div>}
    </div>
  )
}
