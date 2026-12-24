// @/shared/modals/delete-modal.tsx

'use client'

import { FormWindow } from '@/shared/modals/form-window.component'
import { useState } from 'react'
import { FormErrorToast } from '@/shared/components/form-error-toast.component'

type DeleteModalProps = {
  title: string
  description?: string
  error?: string | null
  blocked?: boolean
  confirmLabel?: string
  pendingLabel?: string
  onClose: () => void
  onConfirm: () => Promise<void>
}

export function DeleteModal({
  title,
  description,
  error: externalError,
  blocked = false,
  confirmLabel = 'Eliminar',
  pendingLabel = 'Eliminando...',
  onClose,
  onConfirm,
}: DeleteModalProps) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(externalError ?? null)

  const handleConfirm = async () => {
    setPending(true)
    setError(null)

    try {
      await onConfirm()
      onClose()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No fue posible completar la eliminación.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <FormWindow title={title} description={description} mode="delete" onClose={onClose}>
        {error && <FormErrorToast message={error} />}

        <div className="flex flex-col-reverse gap-2 border-t border-border bg-surface/60 px-6 py-4 sm:flex-row sm:justify-end sm:gap-3">
          {blocked ? (
            <button
              type="button"
              onClick={onClose}
              className="h-11 cursor-pointer rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              Entendido
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                disabled={pending}
                className="h-11 cursor-pointer rounded-xl px-4 text-sm font-medium text-text-muted transition-colors hover:bg-surface hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={pending}
                className="h-11 cursor-pointer rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pending ? pendingLabel : confirmLabel}
              </button>
            </>
          )}
        </div>
    </FormWindow>
  )
}
