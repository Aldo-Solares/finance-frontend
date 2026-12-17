// @/modules/dashboard/trading/utils/trading-visibility.ts

import type { UserSettings } from '@/modules/user/schemas/user-settings.schema'

export function getEnabledDashboardHref(settings: UserSettings): string {
  if (settings.tradingUsEnabled) return '/dashboard/usa'
  if (settings.tradingMxEnabled) return '/dashboard/mexico'
  return '/dashboard'
}

export function getEnabledTradingHref(settings: UserSettings): string {
  if (settings.tradingUsEnabled) return '/trading/trade'
  if (settings.tradingMxEnabled) return '/trading/mx'
  return '/dashboard'
}
