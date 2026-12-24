'use client'

import { ChartNoAxesCombined, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useId, useSyncExternalStore, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const subscribe = () => () => {}
const clientSnapshot = () => true
const serverSnapshot = () => false

export function FormWindow({ title, description, mode, onClose, children, wide = false, aside }: {
  title: string
  description?: string
  mode: 'create' | 'edit' | 'view' | 'delete'
  onClose: () => void
  children: ReactNode
  wide?: boolean
  aside?: ReactNode
}) {
  const titleId = useId()
  const mounted = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot)
  const Icon = mode === 'create' ? Plus : mode === 'edit' ? Pencil : mode === 'delete' ? Trash2 : ChartNoAxesCombined
  if (!mounted) return null
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-5" onClick={(event) => event.stopPropagation()} onSubmit={(event) => event.stopPropagation()}>
      <button type="button" aria-label="Cerrar modal" onClick={onClose} className="absolute inset-0 bg-foreground/55 backdrop-blur-sm" />
      <section role="dialog" aria-modal="true" aria-labelledby={titleId}
        className={`select-scrollbar relative z-10 flex max-h-[calc(100dvh-1.5rem)] w-full flex-col overflow-y-auto rounded-[1.75rem] border border-border bg-background shadow-2xl shadow-foreground/20 ${wide ? 'max-w-4xl' : 'max-w-xl'}`}>
        <header className="flex shrink-0 items-center gap-4 border-b border-border px-5 py-4 sm:px-7 sm:py-5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary"><Icon className="size-5" strokeWidth={1.8} /></span>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
            {description && <p className="mt-1 text-sm leading-5 text-text-muted">{description}</p>}
          </div>
          {aside}
          <button type="button" onClick={onClose} aria-label="Cerrar" className="flex size-9 shrink-0 items-center justify-center rounded-xl text-text-muted transition hover:bg-surface hover:text-foreground"><X className="size-4" /></button>
        </header>
        {children}
      </section>
    </div>,
    document.body,
  )
}
