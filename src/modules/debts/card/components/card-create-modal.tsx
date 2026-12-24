// @/modules/debts/card/components/card-create-modal.tsx

'use client'

import { FormWindow } from '@/shared/modals/form-window.component'

import { FormErrorToast } from '@/shared/components/form-error-toast.component'
import { useActionState, useEffect } from 'react'

import { useFormStatus } from 'react-dom'

import { LoaderCircle, Plus } from 'lucide-react'

import type { ActionState } from '@/core/utils/action-state'

import { createCardAction } from '@/modules/debts/card/actions/card.actions'

import type { Card } from '@/modules/debts/card/schemas/card.schema'

type CardCreateModalProps = {
  onClose: () => void
}

const initialState: ActionState<Card> = {
  success: false,
  message: null,
  data: null,
}

export function CardCreateModal({ onClose }: CardCreateModalProps) {
  const [state, action] = useActionState(createCardAction, initialState)

  useEffect(() => {
    if (state.success) {
      onClose()
    }
  }, [state.success, onClose])

  return (
    <FormWindow title="Nueva tarjeta" description="Agrega una tarjeta al catálogo global." mode="create" onClose={onClose}>
        <form noValidate action={action}>
          <div className="space-y-5 p-6">
            <div>
              <label
                htmlFor="bank"
                className="mb-2 block text-sm font-semibold text-foreground"
              >Banco <span className="text-trading-negative" aria-hidden="true">*</span></label>

              <input
                id="bank"
                name="bank"
                type="text"
                required
                maxLength={100}
                placeholder="Banco"
                className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm text-foreground outline-none placeholder:text-text-muted focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="cardName"
                className="mb-2 block text-sm font-semibold text-foreground"
              >Nombre de la tarjeta <span className="text-trading-negative" aria-hidden="true">*</span></label>

              <input
                id="cardName"
                name="cardName"
                type="text"
                required
                maxLength={100}
                placeholder="Nombre de la tarjeta"
                className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm text-foreground outline-none placeholder:text-text-muted focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="imagePath"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Ruta de la imagen
              </label>

              <input
                id="imagePath"
                name="imagePath"
                type="text"
                maxLength={255}
                placeholder="/images/cards/active/nu-mastercard-gold.png"
                className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm text-foreground outline-none placeholder:text-text-muted focus:border-primary"
              />

              <p className="mt-2 text-xs leading-5 text-text-muted">
                Opcional. Agrega el PNG en frontend/public/images/cards/active o inactive y
                escribe su ruta desde public.
              </p>
            </div>

            <div>
              <label
                htmlFor="defaultMerchant"
                className="mb-2 block text-sm font-semibold text-foreground"
              >
                Comercio predeterminado
              </label>

              <input
                id="defaultMerchant"
                name="defaultMerchant"
                type="text"
                maxLength={100}
                placeholder="Comercio predeterminado"
                className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm text-foreground outline-none placeholder:text-text-muted focus:border-primary"
              />

              <p className="mt-2 text-xs leading-5 text-text-muted">
                Para tarjetas departamentales, escribe la tienda. Si lo dejas
                vacío, no se asignará un comercio automáticamente.
              </p>
            </div>

            {!state.success && state.message && <FormErrorToast message={state.message} fieldErrors={state.fieldErrors} />}
          </div>

          <div className="flex justify-end gap-3 border-t border-border bg-surface/60 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl px-4 py-2.5 text-sm text-text-muted hover:bg-surface"
            >
              Cancelar
            </button>

            <CreateButton />
          </div>
        </form>
    </FormWindow>
  )
}

function CreateButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="flex min-w-36 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
    >
      {pending ? (
        <LoaderCircle className="h-4 w-4 animate-spin" />
      ) : (
        <Plus className="h-4 w-4" />
      )}

      {pending ? 'Guardando...' : 'Crear tarjeta'}
    </button>
  )
}
