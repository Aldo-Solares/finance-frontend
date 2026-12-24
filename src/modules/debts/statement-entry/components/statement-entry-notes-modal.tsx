// @/modules/debts/statement-entry/components/statement-entry-notes-modal.tsx
'use client'

import { FormWindow } from '@/shared/modals/form-window.component'

import { FormErrorToast } from '@/shared/components/form-error-toast.component'
import { LoaderCircle, Save } from 'lucide-react'
import { useActionState, useEffect } from 'react'
import { useFormStatus } from 'react-dom'

import type { ActionState } from '@/core/utils/action-state'
import { updateStatementEntryNotesAction } from '@/modules/debts/statement-entry/actions/statement-entry.actions'
import type { StatementEntry } from '@/modules/debts/statement-entry/schemas/statement-entry.schema'

const initialState: ActionState<StatementEntry> = {
  success: false,
  message: null,
  data: null,
}

export function StatementEntryNotesModal({
  entry,
  onClose,
}: {
  entry: StatementEntry
  onClose: () => void
}) {
  const [state, action] = useActionState(updateStatementEntryNotesAction, initialState)

  useEffect(() => {
    if (state.success) onClose()
  }, [state.success, onClose])

  return (
    <FormWindow title="Notas del movimiento" description="Actualiza la nota de este movimiento." mode="edit" onClose={onClose}>
        <form action={action}>
          <input type="hidden" name="entryId" value={entry.entryId} />
          <div className="space-y-3 px-6 py-5">
            <label htmlFor={`entry-notes-${entry.entryId}`} className="block text-sm font-semibold text-foreground">Nota</label>
            <textarea id={`entry-notes-${entry.entryId}`} name="notes" defaultValue={entry.notes ?? ''} placeholder="Escribe una nota..." rows={5} className="w-full resize-y rounded-xl border border-border bg-surface px-4 py-3 text-sm leading-6 text-foreground outline-none transition placeholder:text-text-muted focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/[0.08]" />
            {state.message && !state.success && <FormErrorToast message={state.message} fieldErrors={state.fieldErrors} />}
          </div>
          <footer className="flex justify-end gap-2 border-t border-border bg-surface/50 px-6 py-4">
            <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-medium text-text-muted transition hover:bg-surface hover:text-foreground">Cancelar</button>
            <SaveButton />
          </footer>
        </form>
    </FormWindow>
  )
}

function SaveButton() {
  const { pending } = useFormStatus()
  return <button type="submit" disabled={pending} className="inline-flex min-w-32 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60">{pending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{pending ? 'Guardando…' : 'Guardar nota'}</button>
}
