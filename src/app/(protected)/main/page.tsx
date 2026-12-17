// @/app/(protected)/main/page.tsx

import { getDebtDashboard } from '@/modules/dashboard/debts/services/debt-dashboard.service';
import { findAllCards } from '@/modules/debts/card/services/card.service';
import { getTradingDashboardForDisplay } from '@/modules/dashboard/trading/services/trading-dashboard.service';
import { LoggedMain } from '@/modules/main/logged/logged-main';
import { getCurrentUser } from '@/modules/user/services/user.service';
import { getCurrentUserSettings } from '@/modules/user/services/user-settings.service';

export default async function Page() {
  const [
    user,
    dashboard,
    cards,
    userSettings,
  ] = await Promise.all([
    getCurrentUser(),
    getDebtDashboard(),
    findAllCards(),
    getCurrentUserSettings(),
  ]);

  const enabledMarkets = [
    ...(userSettings.tradingUsEnabled ? ['US' as const] : []),
    ...(userSettings.tradingMxEnabled ? ['MX' as const] : []),
  ];
  const tradingDashboards = await Promise.all(
    enabledMarkets.map((market) => getTradingDashboardForDisplay(market, userSettings.tradingDisplayCurrency)),
  );

  return (
    <LoggedMain user={user} dashboard={dashboard} cards={cards} userSettings={userSettings} tradingDashboards={tradingDashboards}>
    </LoggedMain>
  );
}
