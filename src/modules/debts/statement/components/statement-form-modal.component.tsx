// @/modules/debts/statement/components/statement-form-modal.component.tsx

'use client'

import { FormWindow } from '@/shared/modals/form-window.component'

import { LoaderCircle } from 'lucide-react'
import type { FormHTMLAttributes, ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { FormErrorToast } from '@/shared/components/form-error-toast.component'

type StatementFormModalProps = {
  title: string
  description: string
  action: NonNullable<FormHTMLAttributes<HTMLFormElement>['action']>
  onClose: () => void
  mode: 'create' | 'edit'
  submitLabel: string
  disabled?: boolean
  errorMessage?: string | null
  fieldErrors?: Record<string, string>
  children: ReactNode
  compact?: boolean
}

export function StatementFormModal({
  title,
  description,
  action,
  onClose,
  mode,
  submitLabel,
  disabled = false,
  errorMessage,
  fieldErrors,
  children,
  compact = false,
}: StatementFormModalProps) {
  return (
    <FormWindow wide={!compact} title={title} description={description} mode={mode} onClose={onClose}>
        <form noValidate action={action} className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="grid min-h-0 flex-1 auto-rows-min grid-cols-1 gap-4 overflow-y-auto bg-background p-5 sm:grid-cols-2 sm:gap-5 sm:p-7 [&>div:not([data-statement-date])]:col-span-full">
            {children}

            {errorMessage && (
              <FormErrorToast message={errorMessage} fieldErrors={fieldErrors} />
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
    </FormWindow>
  )
}

export function StatementFormFieldLabel({
  htmlFor,
  children,
  required = false,
}: {
  htmlFor: string
  children: ReactNode
  required?: boolean
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 block text-sm font-semibold text-foreground"
    >
      {children}{required && <span className="ml-1 text-trading-negative" aria-hidden="true">*</span>}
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
