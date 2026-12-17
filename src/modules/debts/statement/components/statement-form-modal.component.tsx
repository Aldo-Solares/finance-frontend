// @/modules/debts/statement/components/statement-form-modal.component.tsx

'use client'

import { LoaderCircle, X, type LucideIcon } from 'lucide-react'
import type { FormHTMLAttributes, ReactNode } from 'react'
import { useFormStatus } from 'react-dom'

type StatementFormModalProps = {
  title: string
  description: string
  action: NonNullable<FormHTMLAttributes<HTMLFormElement>['action']>
  onClose: () => void
  icon: LucideIcon
  submitLabel: string
  disabled?: boolean
  errorMessage?: string | null
  children: ReactNode
}

export function StatementFormModal({
  title,
  description,
  action,
  onClose,
  icon: Icon,
  submitLabel,
  disabled = false,
  errorMessage,
  children,
}: StatementFormModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar modal"
        className="absolute inset-0 cursor-default bg-foreground/55 backdrop-blur-sm"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="statement-form-title"
        className="relative z-10 flex max-h-[min(760px,calc(100dvh-1.5rem))] w-full max-w-3xl flex-col overflow-hidden rounded-[1.75rem] border border-border bg-background shadow-2xl shadow-foreground/20"
      >
        <header className="flex shrink-0 items-center gap-4 border-b border-border px-5 py-4 sm:px-7 sm:py-5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <Icon className="size-5" strokeWidth={1.8} />
          </span>

          <div className="min-w-0 flex-1">
            <h2
              id="statement-form-title"
              className="text-xl font-semibold tracking-tight text-foreground"
            >
              {title}
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-5 text-text-muted">
              {description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl text-text-muted transition hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
          >
            <X className="size-4" />
          </button>
        </header>

        <form noValidate action={action} className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-background p-5 sm:space-y-6 sm:p-7">
            {children}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-primary/20 bg-primary-soft/50 px-4 py-3 text-sm text-primary"
              >
                {errorMessage}
              </div>
            )}
          </div>

          <footer className="flex shrink-0 items-center justify-end gap-3 border-t border-border bg-background px-5 py-4 sm:px-7">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-text-muted transition hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
            >
              Cancelar
            </button>
            <ModalSubmitButton label={submitLabel} disabled={disabled} />
          </footer>
        </form>
      </section>
    </div>
  )
}

export function StatementFormFieldLabel({
  htmlFor,
  children,
}: {
  htmlFor: string
  children: ReactNode
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 block text-sm font-semibold text-foreground"
    >
      {children}
    </label>
  )
}

function ModalSubmitButton({ label, disabled }: { label: string; disabled: boolean }) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className="inline-flex min-w-36 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/15 transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {pending && <LoaderCircle className="size-4 animate-spin" />}
      {pending ? 'Guardando…' : label}
    </button>
  )
}
