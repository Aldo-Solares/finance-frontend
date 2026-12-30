// @/modules/debts/debtor/actions/debtor.actions.ts

'use server'

import { ApiError } from '@/core/utils/extract-error-message'

import { revalidatePath } from 'next/cache'

import {
  validationActionError,
  actionError,
  type ActionState,
  withActionState,
} from '@/core/utils/action-state'
import {
  CreateDebtorRequestSchema,
  UpdateDebtorRequestSchema,
  type Debtor,
} from '@/modules/debts/debtor/schemas/debtor.schema'
import {
  createDebtor,
  deleteDebtor,
  setDebtorActive,
  updateDebtor,
} from '@/modules/debts/debtor/services/debtor.service'

function revalidateDebtorViews() {
  revalidatePath('/debts/debtors')
  revalidatePath('/debts/statement')
  revalidatePath('/debts/statement/[statementId]', 'page')
  revalidatePath('/dashboard')
}

export async function createDebtorAction(
  _previousState: ActionState<Debtor>,
  formData: FormData,
): Promise<ActionState<Debtor>> {
  const parsed = CreateDebtorRequestSchema.safeParse({
    name: formData.get('name'),
  })

  if (!parsed.success) {
    return validationActionError(parsed.error.issues, 'El nombre no es válido')
  }

  return withActionState(async () => {
    const debtor = await createDebtor(parsed.data)
    if (!debtor.active) {
      throw new ApiError('Ese deudor está oculto. Restáuralo desde el catálogo para volver a usarlo.')
    }
    revalidateDebtorViews()
    return debtor
  }, 'No fue posible crear el deudor')
}

export async function updateDebtorAction(
  _previousState: ActionState<Debtor>,
  formData: FormData,
): Promise<ActionState<Debtor>> {
  const debtorId = Number(formData.get('debtorId'))
  if (!Number.isInteger(debtorId) || debtorId <= 0) {
    return actionError('El deudor no es válido')
  }

  const parsed = UpdateDebtorRequestSchema.safeParse({
    name: formData.get('name'),
    active: formData.get('active') === 'true',
  })
  if (!parsed.success) {
    return validationActionError(parsed.error.issues, 'Los datos no son válidos')
  }

  return withActionState(async () => {
    const debtor = await updateDebtor(debtorId, parsed.data)
    revalidateDebtorViews()
    return debtor
  }, 'No fue posible actualizar el deudor')
}

export async function setDebtorActiveAction(debtorId: number, active: boolean) {
  const debtor = await setDebtorActive(debtorId, active)
  revalidateDebtorViews()
  return debtor
}

export async function deleteDebtorAction(debtorId: number) {
  if (!Number.isInteger(debtorId) || debtorId <= 0) {
    throw new ApiError('El deudor no es válido')
  }

  await deleteDebtor(debtorId)
  revalidateDebtorViews()
}
