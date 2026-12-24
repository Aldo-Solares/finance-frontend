// @/modules/debts/statement/components/statement-notes-modal.tsx
'use client'

import { FormWindow } from '@/shared/modals/form-window.component'

import { FormErrorToast } from '@/shared/components/form-error-toast.component'
import { LoaderCircle, Save } from 'lucide-react'
import { useActionState, useEffect } from 'react'
import { useFormStatus } from 'react-dom'

import type { ActionState } from '@/core/utils/action-state'
import { updateStatementNotesAction } from '@/modules/debts/statement/actions/statement.actions'
import type { Statement } from '@/modules/debts/statement/schemas/statement.schema'

const initialState: ActionState<Statement> = {
  success: false,
  message: null,
  data: null,
}

export function StatementNotesModal({
  statement,
  subtitle,
  onClose,
}: {
  statement: Statement
  subtitle: string
  onClose: () => void
}) {
  const [state, action] = useActionState(updateStatementNotesAction, initialState)

  useEffect(() => {
    if (state.success) onClose()
  }, [state.success, onClose])

  return (
    <FormWindow title="Notas del estado de cuenta" description={subtitle} mode="edit" onClose={onClose}>
        <form action={action}>
          <input type="hidden" name="statementId" value={statement.statementId} />
          <div className="space-y-3 px-6 py-5">
            <label htmlFor={`statement-notes-${statement.statementId}`} className="block text-sm font-semibold text-foreground">Nota</label>
            <textarea id={`statement-notes-${statement.statementId}`} name="notes" defaultValue={statement.notes ?? ''} placeholder="Escribe una nota..." rows={5} className="w-full resize-y rounded-xl border border-border bg-surface px-4 py-3 text-sm leading-6 text-foreground outline-none transition placeholder:text-text-muted focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/[0.08]" />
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
