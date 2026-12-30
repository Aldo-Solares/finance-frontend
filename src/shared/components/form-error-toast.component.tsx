// @/shared/components/form-error-toast.component.tsx
'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { CircleAlert, X } from 'lucide-react'

const subscribe = () => () => {}
const clientSnapshot = () => true
const serverSnapshot = () => false

export function FormErrorToast({ message, fieldErrors }: { message?: string | null; fieldErrors?: Record<string, string> }) {
  const anchor = useRef<HTMLSpanElement>(null)
  const [position, setPosition] = useState<{ top: number; right: number } | null>(null)
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot)
  const [dismissed, setDismissed] = useState<string | null>(null)

  const [previous, setPrevious] = useState({ message, fieldErrors })
  if (previous.message !== message || previous.fieldErrors !== fieldErrors) {
    setPrevious({ message, fieldErrors })
    setDismissed(null)
  }

  useEffect(() => {
    if (!message) return
    const form = anchor.current?.closest('form')
    const dialog = anchor.current?.closest('[role="dialog"]') ?? form
    const update = () => {
      const rect = dialog?.getBoundingClientRect()
      if (!rect) { setPosition(null); return }
      const spaceRight = window.innerWidth - rect.right
      setPosition({
        top: Math.max(8, rect.top + 12),
        right: spaceRight >= 400 ? Math.max(8, spaceRight - 388) : Math.max(8, spaceRight + 12),
      })
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [message, mounted])
  useEffect(() => {
    const form = anchor.current?.closest('form')
    if (!form || !fieldErrors) return
    const fields = Object.keys(fieldErrors).flatMap((name) => Array.from(form.querySelectorAll<HTMLElement>('[id], [name]')).filter((el) => el.id === name || el.getAttribute('name') === name))
    fields.forEach((el) => el.setAttribute('data-form-invalid', 'true'))
    const clearField = (event: Event) => {
      const target = event.target as HTMLElement
      const name = target.getAttribute('name') ?? target.id
      fields.filter((el) => el.id === name || el.getAttribute('name') === name)
        .forEach((el) => el.removeAttribute('data-form-invalid'))
    }
    form.addEventListener('input', clearField)
    form.addEventListener('change', clearField)
    return () => {
      fields.forEach((el) => el.removeAttribute('data-form-invalid'))
      form.removeEventListener('input', clearField)
      form.removeEventListener('change', clearField)
    }
  }, [fieldErrors, mounted])
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setDismissed(message), 10000)
    return () => window.clearTimeout(timer)
  }, [message, fieldErrors])

  return <><span ref={anchor} hidden />{mounted && message && dismissed !== message && createPortal(
    <div style={position ?? undefined} className="pointer-events-none fixed right-3 top-4 z-[1100] flex justify-end">
      <div role="alert" className="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border border-trading-negative/25 bg-background p-4 shadow-lg shadow-black/10 sm:w-96">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-trading-negative-soft text-trading-negative">
          <CircleAlert className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">No se pudo completar la acción</p>
          <p className="mt-1 break-words text-sm leading-5 text-text-muted">{message}</p>
          {fieldErrors && Object.keys(fieldErrors).length > 0 && <p className="mt-1 text-xs text-text-muted">Los campos con error están marcados en rojo.</p>}
        </div>
        <button type="button" onClick={() => setDismissed(message)} aria-label="Cerrar aviso" className="rounded-lg p-1 text-text-muted hover:bg-surface hover:text-foreground">
          <X className="size-4" />
        </button>
      </div>
    </div>, document.body,
  )}</>
}
