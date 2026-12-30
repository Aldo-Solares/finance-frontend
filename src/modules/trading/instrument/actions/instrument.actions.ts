// @/modules/trading/instrument/actions/instrument.actions.ts

'use server'

import { requireAdmin } from '@/core/auth/require-admin'

import {
  ActionState,
  actionError,
  withActionState,
} from '@/core/utils/action-state'
import {
  CreateInstrument,
  CreateInstrumentSchema,
  Instrument,
  UpdateInstrument,
  UpdateInstrumentSchema,
} from '@/modules/trading/instrument/schemas/instrument.schema'
import {
  createInstrument,
  deleteInstrument,
  refreshAllInstrumentPrices,
  refreshInstrumentPrice,
  refreshUsdMxnRate,
  updateInstrument,
} from '@/modules/trading/instrument/services/instrument.service'
import { revalidateTrading } from '@/modules/trading/utils/revalidate-trading'
import { revalidatePath } from 'next/cache'

// ===================
// CREATE
// ===================

export const createInstrumentAction = async (
  payload: CreateInstrument,
): Promise<ActionState<Instrument>> => {
  await requireAdmin()

  const result = CreateInstrumentSchema.safeParse(payload)

  if (!result.success) {
    return actionError(
      result.error.issues[0]?.message ??
        'Los datos del instrumento no son válidos',
    )
  }

  return withActionState(async () => {
    const instrument = await createInstrument(result.data)

    return instrument
  }, 'No fue posible crear el instrumento', 'Instrumento creado correctamente')
}

// ===================
// UPDATE
// ===================

export const updateInstrumentAction = async (
  instrumentId: number,
  payload: UpdateInstrument,
): Promise<ActionState<Instrument>> => {
  await requireAdmin()

  const result = UpdateInstrumentSchema.safeParse(payload)

  if (!result.success) {
    return actionError(
      result.error.issues[0]?.message ??
        'Los datos del instrumento no son válidos',
    )
  }

  return withActionState(async () => {
    const instrument = await updateInstrument(instrumentId, result.data)

    return instrument
  }, 'No fue posible actualizar el instrumento', 'Instrumento actualizado correctamente')
}

// ===================
// DELETE INSTRUMENT
// ===================

export async function deleteInstrumentAction(instrumentId: number) {
  await requireAdmin()

  await deleteInstrument(instrumentId)

  revalidatePath('/', 'layout')
}

export async function refreshInstrumentPriceAction(instrumentId: number) {
  await requireAdmin()

  const instrument = await refreshInstrumentPrice(instrumentId)
  revalidateTradingViews()
  return instrument
}

export async function refreshAllInstrumentPricesAction() {
  await requireAdmin()

  const refreshedCount = await refreshAllInstrumentPrices()
  revalidateTradingViews()
  return refreshedCount
}

export async function refreshUsdMxnRateAction() {
  await requireAdmin()

  const rate = await refreshUsdMxnRate()
  revalidateTradingViews()
  return rate
}

function revalidateTradingViews() {
  revalidatePath('/admin/instrument')
  revalidateTrading()
}
