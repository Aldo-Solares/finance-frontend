// @/modules/debts/statement-entry/actions/statement-entry.actions.ts

'use server'

import { unstable_rethrow } from 'next/navigation'
import { ApiError } from '@/core/utils/extract-error-message'

import { validationActionError } from '@/core/utils/action-state'

import { revalidatePath } from 'next/cache'

import {
  actionError,
  type ActionState,
  withActionState,
} from '@/core/utils/action-state'
import {
  CreateStatementEntryRequestSchema,
  UpdateStatementEntryRequestSchema,
  type StatementEntry,
} from '@/modules/debts/statement-entry/schemas/statement-entry.schema'
import {
  createStatementEntry,
  deleteStatementEntry,
  markStatementEntryPaid,
  markStatementEntriesPaid,
  updateStatementEntry,
  updateStatementEntryNotes,
} from '@/modules/debts/statement-entry/services/statement-entry.service'
import {
  normalizeNullableNumber,
  normalizeNullableString,
  normalizeRequiredNumber,
} from '@/core/utils/form-data'

// ===================
// CREATE
// ===================

export async function createStatementEntryAction(
  _previousState: ActionState<StatementEntry>,
  formData: FormData,
): Promise<ActionState<StatementEntry>> {
  const parsed = CreateStatementEntryRequestSchema.safeParse({
    statementId: normalizeRequiredNumber(formData.get('statementId')),
    categoryId: normalizeRequiredNumber(formData.get('categoryId')),
    debtorId: normalizeRequiredNumber(formData.get('debtorId')),
    description: normalizeNullableString(formData.get('description')),
    merchant: normalizeNullableString(formData.get('merchant')),
    notes: normalizeNullableString(formData.get('notes')),
    date: normalizeNullableString(formData.get('date')),
    amount: normalizeRequiredNumber(formData.get('amount')),
    paid: formData.get('paid') === 'true',
    isRecurring: formData.get('isRecurring') === 'true',
    monthlyPaymentNumber: normalizeNullableNumber(formData.get('monthlyPaymentNumber')),
    totalMonthlyPayments: normalizeNullableNumber(formData.get('totalMonthlyPayments')),
  })

  if (!parsed.success) {
    return validationActionError(parsed.error.issues, 'Los datos del movimiento no son válidos')
  }

  const result = await withActionState(async () => {
    const entry = await createStatementEntry(parsed.data)

    revalidatePath('/debts/statement')
    revalidatePath(`/debts/statement/${entry.statementId}`)
    revalidatePath('/debts/statement/[statementId]', 'page')

    return entry
  }, 'No fue posible crear el movimiento')
  return withDateFieldError(result)
}

// ===================
// UPDATE
// ===================

export async function updateStatementEntryAction(
  _previousState: ActionState<StatementEntry>,
  formData: FormData,
): Promise<ActionState<StatementEntry>> {
  const entryId = Number(formData.get('entryId'))

  if (!Number.isInteger(entryId) || entryId <= 0) {
    return actionError('El movimiento no es válido')
  }

  const parsed = UpdateStatementEntryRequestSchema.safeParse({
    statementId: normalizeRequiredNumber(formData.get('statementId')),
    categoryId: normalizeRequiredNumber(formData.get('categoryId')),
    debtorId: normalizeRequiredNumber(formData.get('debtorId')),
    description: normalizeNullableString(formData.get('description')),
    merchant: normalizeNullableString(formData.get('merchant')),
    notes: normalizeNullableString(formData.get('notes')),
    date: normalizeNullableString(formData.get('date')),
    amount: normalizeRequiredNumber(formData.get('amount')),
    paid: formData.get('paid') === 'true',
    isRecurring: formData.get('isRecurring') === 'true',
    monthlyPaymentNumber: normalizeNullableNumber(formData.get('monthlyPaymentNumber')),
    totalMonthlyPayments: normalizeNullableNumber(formData.get('totalMonthlyPayments')),
    paidThroughInstallment: normalizeNullableNumber(formData.get('paidThroughInstallment')),
  })

  if (!parsed.success) {
    return validationActionError(parsed.error.issues, 'Los datos del movimiento no son válidos')
  }

  const result = await withActionState(async () => {
    const entry = await updateStatementEntry(entryId, parsed.data)

    revalidatePath('/debts/statement')
    revalidatePath(`/debts/statement/${entry.statementId}`)

    return entry
  }, 'No fue posible actualizar el movimiento')
  return withDateFieldError(result)
}

function withDateFieldError<T>(result: ActionState<T>): ActionState<T> {
  if (!result.success && result.message?.includes('fecha de compra debe estar dentro del periodo de corte')) {
    return { ...result, fieldErrors: { date: result.message } }
  }
  return result
}

export async function updateStatementEntryNotesAction(
  _previousState: ActionState<StatementEntry>,
  formData: FormData,
): Promise<ActionState<StatementEntry>> {
  const entryId = Number(formData.get('entryId'))

  if (!Number.isInteger(entryId) || entryId <= 0) {
    return actionError('El movimiento no es válido')
  }

  return withActionState(async () => {
    const entry = await updateStatementEntryNotes(
      entryId,
      normalizeNullableString(formData.get('notes')),
    )

    revalidatePath('/debts/statement')

    return entry
  }, 'No fue posible actualizar las notas del movimiento')
}

// @/modules/debts/statement/actions/statement.actions.ts

// ===================
// DELETE
// ===================

export async function deleteStatementEntryAction(entryId: number) {
  await deleteStatementEntry(entryId)

  revalidatePath('/debts/statement')
}

// ===================
// MARK AS PAID
// ===================

export async function markStatementEntryPaidAction(
  entryId: number,
): Promise<{ success: boolean; message: string }> {
  if (!Number.isInteger(entryId) || entryId <= 0) {
    return { success: false, message: 'El movimiento no es válido.' }
  }

  try {
    await markStatementEntryPaid(entryId)
    revalidatePath('/debts/statement')

    return {
      success: true,
      message: 'Movimiento marcado como pagado.',
    }
  } catch (error) {
    unstable_rethrow(error)
    return {
      success: false,
      message:
        error instanceof ApiError
          ? error.message
          : 'No fue posible marcar el movimiento como pagado.',
    }
  }
}

export async function markStatementEntriesPaidAction(
  entryIds: number[],
): Promise<{ success: boolean; message: string; updatedCount?: number }> {
  const validIds = [...new Set(entryIds)]
  if (
    validIds.length !== entryIds.length ||
    validIds.length === 0 ||
    validIds.length > 500 ||
    validIds.some((id) => !Number.isInteger(id) || id <= 0)
  ) {
    return { success: false, message: 'La selección de movimientos no es válida.' }
  }

  try {
    const updatedCount = await markStatementEntriesPaid(validIds)
    revalidatePath('/debts/statement')
    return { success: true, message: `${updatedCount} movimientos marcados como pagados.`, updatedCount }
  } catch (error) {
    unstable_rethrow(error)
    return {
      success: false,
      message: error instanceof ApiError ? error.message : 'No fue posible marcar los movimientos como pagados.',
    }
  }
}
