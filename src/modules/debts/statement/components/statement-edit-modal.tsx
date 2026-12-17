// @/modules/debts/statement/components/statement-edit-modal.tsx

'use client'

import { Save as SaveIcon } from 'lucide-react'
import { useActionState, useEffect, useState } from 'react'

import type { ActionState } from '@/core/utils/action-state'
import { updateStatementAction } from '@/modules/debts/statement/actions/statement.actions'
import type { Statement } from '@/modules/debts/statement/schemas/statement.schema'
import type { UserCard } from '@/modules/debts/user-card/schemas/user-card.schema'
import { getUserCardLabel } from '@/modules/debts/user-card/schemas/user-card.schema'
import { SelectInput } from '@/shared/inputs/select-input'
import { TextInput } from '@/shared/inputs/text-input'

import { StatementPeriodFields } from './statement-period-fields.component'
import {
  StatementFormFieldLabel,
  StatementFormModal,
} from './statement-form-modal.component'

type StatementEditModalProps = {
  statement: Statement
  userCards: UserCard[]
  onClose: () => void
}

const initialState: ActionState<Statement> = {
  success: false,
  message: null,
  data: null,
}

export function StatementEditModal({
  statement,
  userCards,
  onClose,
}: StatementEditModalProps) {
  const [userCardId, setUserCardId] = useState(statement.userCardId)

  const [periodEnd, setPeriodEnd] = useState(statement.periodEnd ?? '')

  const [paymentDate, setPaymentDate] = useState(statement.paymentDate ?? '')

  const [state, action] = useActionState(updateStatementAction, initialState)
  const canSave = Boolean(
    periodEnd && paymentDate && paymentDate > periodEnd,
  )

  useEffect(() => {
    if (state.success) {
      onClose()
    }
  }, [state.success, onClose])

  const userCardOptions = userCards.map((userCard) => ({
    value: userCard.userCardId,
    label: getUserCardLabel(userCard),
  }))

  const handlePeriodEndChange = (value: string) => {
    setPeriodEnd(value)
  }

  return (
    <StatementFormModal
      title="Editar periodo"
      description="Actualiza tarjeta, fechas del periodo o notas."
      action={action}
      onClose={onClose}
      icon={SaveIcon}
      submitLabel="Guardar cambios"
      disabled={!canSave}
      errorMessage={!state.success ? state.message : null}
    >
      <input type="hidden" name="statementId" value={statement.statementId} />

      <div>
        <StatementFormFieldLabel htmlFor="edit-user-card-id">Tarjeta</StatementFormFieldLabel>
        <SelectInput
          id="edit-user-card-id"
          name="userCardId"
          options={userCardOptions}
          value={String(userCardId)}
          onChange={(value) => setUserCardId(Number(value))}
        />
      </div>

      <StatementPeriodFields
        periodEnd={periodEnd}
        paymentDate={paymentDate}
        onPeriodEndChange={handlePeriodEndChange}
        onPaymentDateChange={setPaymentDate}
      />

      <div>
        <StatementFormFieldLabel htmlFor="edit-notes">Notas</StatementFormFieldLabel>
        <TextInput
          id="edit-notes"
          name="notes"
          defaultValue={statement.notes ?? ''}
          placeholder="Notas del estado de cuenta"
        />
      </div>
    </StatementFormModal>
  )
}
