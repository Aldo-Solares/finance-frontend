// @/modules/trading/trade-sale/actions/trade-sale.actions.ts

'use server'

import { validationActionError } from '@/core/utils/action-state'

import { revalidateTrading } from '@/modules/trading/utils/revalidate-trading'

import {
  type ActionState,
  withActionState,
} from '@/core/utils/action-state'

import {
  CreateTradeSaleSchema,
  UpdateTradeSaleSchema,
  type TradeSale,
} from '@/modules/trading/trade-sale/schemas/trade-sale.schema'

import {
  createTradeSale,
  deleteTradeSale,
  updateTradeSale,
} from '@/modules/trading/trade-sale/services/trade-sale.service'

// ===================
// CREATE
// ===================

export async function createTradeSaleAction(
  input: unknown,
): Promise<ActionState<TradeSale>> {
  const parsed = CreateTradeSaleSchema.safeParse(input)

  if (!parsed.success) {
    return validationActionError(parsed.error.issues, 'Los datos de la venta no son válidos.')
  }

  return withActionState(async () => {
    const sale = await createTradeSale(parsed.data)

    revalidateTrading()

    return sale
  }, 'No fue posible registrar la venta.', 'Venta registrada correctamente.')
}

// ===================
// UPDATE
// ===================

export async function updateTradeSaleAction(
  tradeSaleId: number,
  input: unknown,
): Promise<ActionState<TradeSale>> {
  const parsed = UpdateTradeSaleSchema.safeParse(input)

  if (!parsed.success) {
    return validationActionError(parsed.error.issues, 'Los datos de la venta no son válidos.')
  }

  return withActionState(async () => {
    const sale = await updateTradeSale(tradeSaleId, parsed.data)

    revalidateTrading()

    return sale
  }, 'No fue posible actualizar la venta.', 'Venta actualizada correctamente.')
}

// ===================
// DELETE
// ===================

export async function deleteTradeSaleAction(tradeSaleId: number) {
  await deleteTradeSale(tradeSaleId)

  revalidateTrading()
}
