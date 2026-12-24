// @/modules/debts/debtor/components/debtor-form-modal.component.tsx

'use client'

import { FormWindow } from '@/shared/modals/form-window.component'

import { FormErrorToast } from '@/shared/components/form-error-toast.component'
import { FieldLabel } from '@/shared/inputs/field-label.component'
import { Check, LoaderCircle } from 'lucide-react'
import { useActionState, useEffect, useState, useSyncExternalStore } from 'react'
import { useFormStatus } from 'react-dom'
import { createPortal } from 'react-dom'

import type { ActionState } from '@/core/utils/action-state'
import {
  createDebtorAction,
  updateDebtorAction,
} from '@/modules/debts/debtor/actions/debtor.actions'
import type { Debtor } from '@/modules/debts/debtor/schemas/debtor.schema'

type DebtorFormModalProps = {
  debtor: Debtor | null
  onClose: () => void
  onCreated?: (debtor: Debtor) => void
}

const initialState: ActionState<Debtor> = {
  success: false,
  message: null,
  data: null,
}

const subscribeToNothing = () => () => {}
const getClientSnapshot = () => true
const getServerSnapshot = () => false

export function DebtorFormModalComponent({
  debtor,
  onClose,
  onCreated,
}: DebtorFormModalProps) {
  const mounted = useSyncExternalStore(
    subscribeToNothing,
    getClientSnapshot,
    getServerSnapshot,
  )
  const editing = debtor !== null
  const [name, setName] = useState(debtor?.name ?? '')
  const [active, setActive] = useState(debtor?.active ?? true)
  const [createState, createAction] = useActionState(createDebtorAction, initialState)
  const [updateState, updateAction] = useActionState(updateDebtorAction, initialState)
  const state = editing ? updateState : createState

  useEffect(() => {
    if (!state.success) return
    if (!editing && state.data) onCreated?.(state.data)
    onClose()
  }, [editing, onClose, onCreated, state.data, state.success])

  if (!mounted) return null

  return createPortal(
    <FormWindow title={editing ? 'Editar deudor' : 'Nuevo deudor'} description={editing ? 'Actualiza el nombre o su disponibilidad para movimientos nuevos.' : 'Agrega una persona al catálogo de deudores.'} mode={editing ? 'edit' : 'create'} onClose={onClose}>
        <form noValidate action={editing ? updateAction : createAction} className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {editing && <input type="hidden" name="debtorId" value={debtor.debtorId} />}
          {editing && <input type="hidden" name="active" value={active ? 'true' : 'false'} />}
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-7">
            <div>
              <FieldLabel htmlFor="debtor-name" required>Nombre</FieldLabel>
              <input
                id="debtor-name"
                name="name"
                type="text"
                required
                maxLength={150}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Nombre de la persona"
                className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm text-foreground outline-none transition-colors placeholder:text-text-muted focus:border-primary focus:bg-background"
              />
            </div>

            {editing && (
              <div className="flex items-center justify-between rounded-2xl border border-border bg-surface/60 p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Disponible para movimientos</p>
                  <p className="mt-1 text-xs text-text-muted">Al ocultarlo, conserva su historial y deja de aparecer como sugerencia.</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  aria-label="Disponible para movimientos"
                  onClick={() => setActive((value) => !value)}
                  className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${active ? 'bg-primary' : 'bg-border'}`}
                >
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-sm transition-transform ${active ? 'translate-x-5' : 'translate-x-0'}`}>
                    {active && <Check className="h-3 w-3 text-primary" />}
                  </span>
                </button>
              </div>
            )}

            {!state.success && state.message && <FormErrorToast message={state.message} fieldErrors={state.fieldErrors} />}
          </div>

          <footer className="flex shrink-0 items-center justify-end gap-3 border-t border-border bg-background px-5 py-4 sm:px-7">
            <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-text-muted transition hover:bg-surface hover:text-foreground">Cancelar</button>
            <DebtorSaveButton editing={editing} />
          </footer>
        </form>
    </FormWindow>,
    document.body,
  )
}

function DebtorSaveButton({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} className="flex min-w-36 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
      {pending && <LoaderCircle className="h-4 w-4 animate-spin" />}
      {pending ? 'Guardando...' : editing ? 'Guardar cambios' : 'Agregar deudor'}
    </button>
  )
}
