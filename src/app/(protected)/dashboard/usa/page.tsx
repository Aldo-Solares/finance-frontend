// @/app/(protected)/dashboard/usa/page.tsx

import { TradingDashboardPage } from '@/modules/dashboard/trading/components/trading-dashboard-page'
import { getEnabledDashboardHref } from '@/modules/dashboard/trading/utils/trading-visibility'
import { getTradingDashboardForDisplay } from '@/modules/dashboard/trading/services/trading-dashboard.service'
import { getCurrentUserSettings } from '@/modules/user/services/user-settings.service'
import { redirect } from 'next/navigation'

export default async function Page() {
  const settings = await getCurrentUserSettings()
  if (!settings.tradingUsEnabled) redirect(getEnabledDashboardHref(settings))
  const dashboard = await getTradingDashboardForDisplay('US', settings.tradingDisplayCurrency)
  return <TradingDashboardPage dashboard={dashboard} requestedDisplayCurrency={settings.tradingDisplayCurrency} />
}
