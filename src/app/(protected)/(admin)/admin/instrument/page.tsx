// @/app/(protected)/(admin)/admin/instrument/page.tsx

import { InstrumentPage } from '@/modules/trading/instrument/components/instrument-page'
import { getInstruments, getUsdMxnRate } from '@/modules/trading/instrument/services/instrument.service'
import { getCurrentUserSettings } from '@/modules/user/services/user-settings.service'

export default async function Page() {
  const settings = await getCurrentUserSettings()
  const enabledMarkets = [
    ...(settings.tradingUsEnabled ? ['US' as const] : []),
    ...(settings.tradingMxEnabled ? ['MX' as const] : []),
  ]
  const [allInstruments, exchangeRate] = await Promise.all([getInstruments(), getUsdMxnRate()])
  const instruments = allInstruments.filter((instrument) => enabledMarkets.includes(instrument.market))

  return <InstrumentPage instruments={instruments} enabledMarkets={enabledMarkets} exchangeRate={exchangeRate} />
}
