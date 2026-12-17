// @/modules/dashboard/shared/dashboard-chart-panel.component.tsx

'use client'

import { Expand, X, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'

type DashboardChartPanelProps = {
  eyebrow: string
  title: string
  description: string
  icon: LucideIcon
  children: ReactNode
  expandedContent?: ReactNode
  fixedHeight?: boolean
}

export function DashboardChartPanel({
  eyebrow,
  title,
  description,
  icon: Icon,
  children,
  expandedContent,
  fixedHeight = false,
}: DashboardChartPanelProps) {
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (!expanded) return

    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [expanded])

  return (
    <section
      className={`flex min-w-0 flex-col rounded-3xl border border-border/70 bg-background p-5 shadow-sm shadow-black/[0.025] sm:p-6 ${fixedHeight ? 'h-[26rem] min-h-0' : 'h-full min-h-[22rem]'}`}
    >
      <header className="grid min-h-[5.75rem] grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft/70 text-primary">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase leading-4 tracking-[0.16em] text-text-muted">
              {eyebrow}
            </p>
            <h2 className="mt-1 truncate text-lg font-semibold leading-6 tracking-tight text-foreground">
              {title}
            </h2>
            <p className="mt-1 line-clamp-2 text-sm leading-5 text-text-muted">
              {description}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label={`Ampliar ${title}`}
          title="Ver gráfica completa"
          onClick={() => setExpanded(true)}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-primary/25 bg-primary-soft px-3 text-primary shadow-sm transition hover:border-primary/40 hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <Expand className="size-4" aria-hidden="true" />
          <span className="text-xs font-semibold">Ampliar</span>
        </button>
      </header>

      <div
        className={`mt-5 min-h-0 flex-1 ${fixedHeight ? 'overflow-hidden' : ''}`}
      >
        {children}
      </div>

      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setExpanded(false)
          }}
          className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-black/45 p-4 backdrop-blur-[2px] sm:p-6"
        >
          <div className="flex h-[min(88dvh,56rem)] max-h-[calc(100dvh-2rem)] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-border bg-background shadow-2xl sm:max-h-[calc(100dvh-3rem)]">
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-7 sm:py-5">
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft/70 text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-text-muted">
                    {eyebrow}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-foreground sm:text-xl">
                    {title}
                  </h2>
                  <p className="mt-1 text-sm text-text-muted">{description}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Cerrar gráfica"
                onClick={() => setExpanded(false)}
                className="flex size-9 shrink-0 items-center justify-center rounded-xl text-text-muted transition hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
              <div className="min-h-full w-full">
                {expandedContent ?? children}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
