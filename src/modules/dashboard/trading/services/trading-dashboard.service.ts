// @/modules/dashboard/trading/services/trading-dashboard.service.ts

import { fetchServer } from '@/core/api/api-server'
import { parseApiResponse } from '@/core/api/api-response'
import { getUsdMxnRate } from '@/modules/trading/instrument/services/instrument.service'
import { convertTradingDashboard } from '@/modules/trading/utils/currency-conversion'
import {
  TradingDashboardSchema,
  type TradingDashboard,
} from '@/modules/dashboard/trading/schemas/trading-dashboard.schema'

type Market = 'US' | 'MX'

export async function getTradingDashboard(
  market: Market,
): Promise<TradingDashboard> {
  const response = await fetchServer(
    `/dashboard/trading?market=${market}`,
    { method: 'GET' },
  )

  return parseApiResponse(
    response,
    TradingDashboardSchema,
    'No fue posible obtener el dashboard de trading.',
  )
}

export async function getTradingDashboardForDisplay(
  market: Market,
  displayCurrency: 'MXN' | 'USD',
): Promise<TradingDashboard> {
  const [dashboard, exchangeRate] = await Promise.all([
    getTradingDashboard(market),
    getUsdMxnRate(),
  ])
  return convertTradingDashboard(dashboard, displayCurrency, exchangeRate.rate)
}
