// @/modules/debts/concept/components/concept-form-modal.tsx

'use client'

import { FormWindow } from '@/shared/modals/form-window.component'

import { FormErrorToast } from '@/shared/components/form-error-toast.component'
import { FieldLabel } from '@/shared/inputs/field-label.component'
import { useActionState, useEffect, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { LoaderCircle, Plus, Save } from 'lucide-react'

import type { ActionState } from '@/core/utils/action-state'
import {
  createConceptAction,
  updateConceptAction,
} from '@/modules/debts/concept/actions/concept.actions'
import type { Concept } from '@/modules/debts/concept/schemas/concept.schema'

import { CategoryIconView } from './category-icon'

type ConceptFormModalProps = {
  concept: Concept | null
  onClose: () => void
}

const initialState: ActionState<Concept> = {
  success: false,
  message: null,
  data: null,
}

export function ConceptFormModal({ concept, onClose }: ConceptFormModalProps) {
  const editing = concept !== null
  const [name, setName] = useState(concept?.name ?? '')

  const [createState, createAction] = useActionState(
    createConceptAction,
    initialState,
  )

  const [updateState, updateAction] = useActionState(
    updateConceptAction,
    initialState,
  )

  const state = editing ? updateState : createState

  const action = editing ? updateAction : createAction

  useEffect(() => {
    if (state.success) {
      onClose()
    }
  }, [state.success, onClose])

  return (
    <FormWindow title={editing ? 'Editar categoría' : 'Nueva categoría'} description={editing ? 'Actualiza el nombre de la categoría.' : 'Agrega una nueva clasificación para tus movimientos.'} mode={editing ? 'edit' : 'create'} onClose={onClose}>
        <form noValidate action={action}>
          {editing && (
            <input type="hidden" name="categoryId" value={concept.categoryId} />
          )}

          <div className="p-6">
            <FieldLabel htmlFor="name" required>Nombre</FieldLabel>

            <div className="relative">
              <CategoryIconView
                categoryName={name}
                className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary"
              />

              <input
                id="name"
                name="name"
                required
                type="text"
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Nombre"
                className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-text-muted focus:border-primary focus:bg-background"
              />
            </div>

            {!state.success && state.message && <FormErrorToast message={state.message} fieldErrors={state.fieldErrors} />}
          </div>

          <div className="flex justify-end gap-3 border-t border-border bg-surface/60 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-medium text-text-muted hover:bg-surface"
            >
              Cancelar
            </button>

            <ConceptSaveButton editing={editing} />
          </div>
        </form>
    </FormWindow>
  )
}

function ConceptSaveButton({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="flex min-w-36 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? (
        <LoaderCircle className="h-4 w-4 animate-spin" />
      ) : editing ? (
        <Save className="h-4 w-4" />
      ) : (
        <Plus className="h-4 w-4" />
      )}

      {pending
        ? 'Guardando...'
        : editing
          ? 'Guardar cambios'
          : 'Crear categoría'}
    </button>
  )
}
