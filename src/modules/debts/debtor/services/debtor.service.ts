// @/modules/debts/debtor/services/debtor.service.ts

import { z } from 'zod'

import { fetchServer } from '@/core/api/api-server'
import { parseApiResponse } from '@/core/api/api-response'
import {
  DebtorSchema,
  type Debtor,
  type CreateDebtorRequest,
  type UpdateDebtorRequest,
} from '@/modules/debts/debtor/schemas/debtor.schema'

export async function findAllDebtors(): Promise<Debtor[]> {
  const response = await fetchServer('/debtors', { method: 'GET' })
  return parseApiResponse(response, z.array(DebtorSchema), 'No fue posible obtener los deudores')
}

export async function createDebtor(request: CreateDebtorRequest): Promise<Debtor> {
  const response = await fetchServer('/debtors', {
    method: 'POST',
    body: JSON.stringify(request),
  })
  return parseApiResponse(response, DebtorSchema, 'No fue posible crear el deudor')
}

export async function updateDebtor(
  debtorId: number,
  request: UpdateDebtorRequest,
): Promise<Debtor> {
  const response = await fetchServer(`/debtors/${debtorId}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  })
  return parseApiResponse(response, DebtorSchema, 'No fue posible actualizar el deudor')
}

export async function setDebtorActive(debtorId: number, active: boolean): Promise<Debtor> {
  const response = await fetchServer(`/debtors/${debtorId}/active`, {
    method: 'PATCH',
    body: JSON.stringify({ active }),
  })
  return parseApiResponse(response, DebtorSchema, 'No fue posible cambiar el estado del deudor')
}

export async function deleteDebtor(debtorId: number): Promise<void> {
  const response = await fetchServer(`/debtors/${debtorId}`, { method: 'DELETE' })
  await parseApiResponse(response, z.null(), 'No fue posible eliminar el deudor')
}
