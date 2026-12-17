// @/app/(protected)/trading/trade/page.tsx

import { getInstruments, getUsdMxnRate } from '@/modules/trading/instrument/services/instrument.service'
import { TradePage } from '@/modules/trading/trade/components/trade-page'
import { getTrades } from '@/modules/trading/trade/services/trade.service'
import { getCurrentUserSettings } from '@/modules/user/services/user-settings.service'
import { getEnabledTradingHref } from '@/modules/dashboard/trading/utils/trading-visibility'
import { redirect } from 'next/navigation'

export default async function Page() {
  const settings = await getCurrentUserSettings()
  if (!settings.tradingUsEnabled) redirect(getEnabledTradingHref(settings))
  const [trades, instruments, exchangeRate] = await Promise.all([getTrades('US'), getInstruments(), getUsdMxnRate()])

  return (
    <TradePage
      trades={trades}
      market="US"
      instruments={instruments}
      displayCurrency={settings.tradingDisplayCurrency}
      usdMxnRate={exchangeRate.rate}
    />
  )
}
