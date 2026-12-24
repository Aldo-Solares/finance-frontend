// @/modules/debts/statement/components/statement-create-modal.tsx

'use client'

import { useActionState, useEffect, useRef, useState } from 'react'

import type { ActionState } from '@/core/utils/action-state'
import {
  createStatementAction,
  getStatementDateSuggestionAction,
} from '@/modules/debts/statement/actions/statement.actions'
import type { Statement } from '@/modules/debts/statement/schemas/statement.schema'
import type { UserCard } from '@/modules/debts/user-card/schemas/user-card.schema'
import { getUserCardLabel } from '@/modules/debts/user-card/schemas/user-card.schema'
import { SelectInput } from '@/shared/inputs/select-input'
import { useUserSettings } from '@/modules/user/providers/user-settings-provider'

import { StatementPeriodFields } from './statement-period-fields.component'
import {
  StatementFormFieldLabel,
  StatementFormModal,
} from './statement-form-modal.component'
type StatementCreateModalProps = {
  userCards: UserCard[]
  statements: Statement[]
  selectedUserCardId: number | null
  onClose: () => void
}

const initialState: ActionState<Statement> = {
  success: false,
  message: null,
  data: null,
}

export function StatementCreateModal({
  userCards,
  statements,
  selectedUserCardId,
  onClose,
}: StatementCreateModalProps) {
  const { userSettings } = useUserSettings()
  const preferredCard = userCards.find(
    (card) =>
      card.visible && card.userCardId === userSettings.defaultUserCardId,
  )
  const initialUserCardId =
    selectedUserCardId ??
    preferredCard?.userCardId ??
    userCards.find((card) => card.visible)?.userCardId ??
    0

  const [userCardId, setUserCardId] = useState(initialUserCardId)

  const [periodEnd, setPeriodEnd] = useState('')

  const [paymentDate, setPaymentDate] = useState('')
  const [suggestionLoading, setSuggestionLoading] = useState(
    initialUserCardId > 0,
  )
  const datesTouched = useRef({ periodEnd: false, paymentDate: false })

  const [state, action] = useActionState(createStatementAction, initialState)
  const duplicatePeriod = Boolean(
    periodEnd &&
    statements.some(
      (statement) =>
        statement.userCardId === userCardId &&
        statement.year === Number(periodEnd.slice(0, 4)) &&
        statement.month === Number(periodEnd.slice(5, 7)),
    ),
  )
  const canCreate = Boolean(
    userCardId > 0 &&
    periodEnd &&
    paymentDate &&
    paymentDate > periodEnd &&
    !duplicatePeriod,
  )

  useEffect(() => {
    if (userCardId <= 0) {
      return
    }

    let cancelled = false

    async function loadSuggestion() {
      try {
        const result = await getStatementDateSuggestionAction(userCardId)

        if (cancelled) return

        if (result.success && result.data) {
          if (!datesTouched.current.periodEnd) {
            setPeriodEnd(result.data.periodEnd ?? '')
          }
          if (!datesTouched.current.paymentDate) {
            setPaymentDate(result.data.paymentDate ?? '')
          }
        }
      } finally {
        if (!cancelled) setSuggestionLoading(false)
      }
    }

    void loadSuggestion()

    return () => {
      cancelled = true
    }
  }, [userCardId])

  useEffect(() => {
    if (state.success) {
      onClose()
    }
  }, [state.success, onClose])

  const userCardOptions = userCards.map((userCard) => ({
    value: userCard.userCardId,
    label: getUserCardLabel(userCard),
  }))

  const handleUserCardChange = (value: string) => {
    const nextUserCardId = Number(value)

    datesTouched.current = { periodEnd: false, paymentDate: false }
    setSuggestionLoading(nextUserCardId > 0)
    setUserCardId(nextUserCardId)

    setPeriodEnd('')
    setPaymentDate('')
  }

  const handlePeriodEndChange = (value: string) => {
    datesTouched.current.periodEnd = true
    setPeriodEnd(value)
  }

  return (
    <StatementFormModal
      title="Nuevo periodo"
      description="Define las fechas del periodo."
      action={action}
      onClose={onClose}
      mode="create"
      submitLabel="Crear periodo"
      disabled={!canCreate}
      errorMessage={!state.success ? state.message : null}
      fieldErrors={state.fieldErrors}
    >
      <div>
        <StatementFormFieldLabel htmlFor="create-user-card-id" required>
          Tarjeta
        </StatementFormFieldLabel>
        <SelectInput
          id="create-user-card-id"
          name="userCardId"
          required
          options={userCardOptions}
          value={String(userCardId)}
          onChange={handleUserCardChange}
        />
      </div>

      <StatementPeriodFields
        duplicatePeriod={duplicatePeriod}
        periodEnd={periodEnd}
        paymentDate={paymentDate}
        onPeriodEndChange={handlePeriodEndChange}
        onPaymentDateChange={(value) => {
          datesTouched.current.paymentDate = true
          setPaymentDate(value)
        }}
        suggestionLoading={suggestionLoading}
      />
    </StatementFormModal>
  )
}
