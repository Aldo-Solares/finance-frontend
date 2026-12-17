// @/modules/dashboard/debts/services/debt-dashboard.service.ts

import { fetchServer } from '@/core/api/api-server'
import { parseApiResponse } from '@/core/api/api-response'
import {
  DebtDashboardFilterSchema,
  DebtDashboardSchema,
  type DebtDashboard,
  type DebtDashboardFilter,
} from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'

export async function getDebtDashboard(
  input: DebtDashboardFilter = {},
): Promise<DebtDashboard> {
  const filter = DebtDashboardFilterSchema.parse(input)

  const params = new URLSearchParams()

  if (filter.year !== undefined) {
    params.set('year', filter.year.toString())
  }

  if (filter.month !== undefined) {
    params.set('month', filter.month.toString())
  }

  if (filter.userCardId !== undefined) {
    params.set('userCardId', filter.userCardId.toString())
  }

  if (filter.categoryId !== undefined) {
    params.set('categoryId', filter.categoryId.toString())
  }

  if (filter.debtorId !== undefined) {
    params.set('debtorId', filter.debtorId.toString())
  }

  const query = params.toString()

  const response = await fetchServer(
    query ? `/dashboard/debts?${query}` : '/dashboard/debts',
    {
      method: 'GET',
    },
  )

  return parseApiResponse(
    response,
    DebtDashboardSchema,
    'No fue posible obtener el dashboard.',
  )
}
