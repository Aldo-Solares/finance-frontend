// @/modules/debts/card/actions/card.actions.ts

'use server'

import { requireAdmin } from '@/core/auth/require-admin'

import { validationActionError } from '@/core/utils/action-state'

import { revalidatePath } from 'next/cache'

import {
  actionError,
  type ActionState,
  withActionState,
} from '@/core/utils/action-state'

import {
  CreateCardRequestSchema,
  UpdateCardRequestSchema,
  type Card,
} from '@/modules/debts/card/schemas/card.schema'

import {
  createCard,
  deleteCard,
  updateCard,
} from '@/modules/debts/card/services/card.service'
import {
  normalizeNullableString,
  normalizeRequiredString,
} from '@/core/utils/form-data'

// ===================
// CREATE
// ===================

export async function createCardAction(
  _previousState: ActionState<Card>,
  formData: FormData,
): Promise<ActionState<Card>> {
  await requireAdmin()

  const parsed = CreateCardRequestSchema.safeParse({
    bank: normalizeRequiredString(formData.get('bank')),
    cardName: normalizeRequiredString(formData.get('cardName')),
    defaultMerchant: normalizeNullableString(formData.get('defaultMerchant')),
    imagePath: normalizeNullableString(formData.get('imagePath')),
  })

  if (!parsed.success) {
    return validationActionError(parsed.error.issues, 'Los datos no son válidos')
  }

  return withActionState(async () => {
    const card = await createCard(parsed.data)

    revalidatePath('/admin/card')
    revalidatePath('/debts/card')

    return card
  }, 'No fue posible crear la tarjeta')
}

// ===================
// UPDATE
// ===================

export async function updateCardAction(
  _previousState: ActionState<Card>,
  formData: FormData,
): Promise<ActionState<Card>> {
  await requireAdmin()

  const cardId = Number(formData.get('cardId'))

  if (!Number.isInteger(cardId) || cardId <= 0) {
    return actionError('La tarjeta no es válida')
  }

  const parsed = UpdateCardRequestSchema.safeParse({
    bank: normalizeRequiredString(formData.get('bank')),
    cardName: normalizeRequiredString(formData.get('cardName')),
    defaultMerchant: normalizeNullableString(formData.get('defaultMerchant')),
    imagePath: normalizeNullableString(formData.get('imagePath')),
    available: formData.get('available') === 'on',
  })

  if (!parsed.success) {
    return validationActionError(parsed.error.issues, 'Los datos no son válidos')
  }

  return withActionState(async () => {
    const card = await updateCard(cardId, parsed.data)

    revalidatePath('/admin/card')
    revalidatePath('/debts/card')

    return card
  }, 'No fue posible actualizar la tarjeta')
}

// ===================
// DELETE
// ===================

export async function deleteCardAction(cardId: number) {
  await requireAdmin()

  await deleteCard(cardId)

  revalidatePath('/admin/card')
  revalidatePath('/debts/card')
}
