// @/modules/main/logged/logged-main.tsx

import type { ReactNode } from 'react'
import { ChartNoAxesCombined } from 'lucide-react'

import type { DebtDashboard } from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'
import type { Card } from '@/modules/debts/card/schemas/card.schema'
import { DebtDashboardOverview } from '@/modules/dashboard/debts/views/debt-dashboard-overview'
import { DebtDashboardStatements } from '@/modules/dashboard/debts/views/debt-dashboard-statements'
import type { User } from '@/modules/user/schemas/user.schema'
import type { UserSettings } from '@/modules/user/schemas/user-settings.schema'
import type { TradingDashboard } from '@/modules/dashboard/trading/schemas/trading-dashboard.schema'
import { TradingDashboardAllocationChart } from '@/modules/dashboard/trading/components/trading-dashboard-allocation-chart.component'

import { HeroComponent } from '@/shared/components/hero-component'
import { LoggedNavigation } from './logged-navigation'

type LoggedMainProps = {
  user: User
  children?: ReactNode
  dashboard: DebtDashboard
  cards: Card[]
  userSettings: UserSettings
  tradingDashboards: TradingDashboard[]
}

export function LoggedMain({
  user,
  children,
  dashboard,
  cards,
  userSettings,
  tradingDashboards,
}: LoggedMainProps) {
  const dashboardHref = userSettings.tradingUsEnabled
    ? '/dashboard/usa'
    : userSettings.tradingMxEnabled
      ? '/dashboard/mexico'
      : '/dashboard'

  return (
    <section className="flex w-full flex-col gap-8">
      <HeroComponent
        eyebrow="Bienvenido de nuevo"
        title={user.name}
        description="Tu espacio para entender, organizar y hacer crecer tus finanzas desde un solo lugar."
        rightContent={{
          type: 'actions',
          items: [
            {
              href: dashboardHref,
              label: 'Dashboard',
              icon: ChartNoAxesCombined,
              variant: 'primary',
            },
          ],
        }}
      />

      <DebtDashboardOverview
        dashboard={dashboard}
        cards={cards}
        secondaryContent={
          tradingDashboards.length > 0 ? (
            <TradingDashboardAllocationChart
              positions={tradingDashboards[0].positions}
              currency={tradingDashboards[0].currency}
            />
          ) : (
            <div className="flex min-h-[26rem] items-center justify-center rounded-3xl border border-dashed border-border bg-background px-6 text-center">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Distribución del portafolio
                </p>
                <p className="mt-1 max-w-sm text-sm text-text-muted">
                  Activa un mercado de trading en tus ajustes para ver aquí la
                  distribución de tus instrumentos.
                </p>
              </div>
            </div>
          )
        }
      />

      <DebtDashboardStatements
        statements={dashboard.statements}
        cards={cards}
        limit={3}
      />

      <LoggedNavigation />

      {children}
    </section>
  )
}
