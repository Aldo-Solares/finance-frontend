// @/modules/dashboard/trading/components/trading-dashboard-page.tsx

import { PrivateAmount } from '@/modules/user/components/private-amount.component'
import Link from 'next/link'
import { ArrowUpRight, BriefcaseBusiness } from 'lucide-react'

import { PortfolioOverview } from '@/modules/dashboard/trading/components/portfolio-overview.component'
import { DashboardSwitcher } from '@/modules/dashboard/shared/dashboard-switcher'
import { TradingDashboardAllocationChart } from '@/modules/dashboard/trading/components/trading-dashboard-allocation-chart.component'
import { TradingDashboardPerformanceChart } from '@/modules/dashboard/trading/components/trading-dashboard-performance-chart.component'
import { TradingDashboardRealizedChart } from '@/modules/dashboard/trading/components/trading-dashboard-realized-chart.component'
import type { TradingDashboard } from '@/modules/dashboard/trading/schemas/trading-dashboard.schema'
import { HeroComponent } from '@/shared/components/hero-component'
import { formatDisplayDate } from '@/shared/utils/date-format'

type Market = 'US' | 'MX'

type TradingDashboardPageProps = {
  dashboard: TradingDashboard
  requestedDisplayCurrency: 'MXN' | 'USD'
}

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
}

function formatQuantity(value: number) {
  return new Intl.NumberFormat('es-MX', { maximumFractionDigits: 6 }).format(value)
}

export function TradingDashboardPage({ dashboard, requestedDisplayCurrency }: TradingDashboardPageProps) {
  const market: Market = dashboard.market
  const currency = dashboard.currency
  const recentPurchases = dashboard.recentPurchases
  const marketName = market === 'US' ? 'Estados Unidos' : 'México'
  const operationsHref = market === 'US' ? '/trading/trade' : '/trading/mx'

  return (
    <div className="w-full space-y-5">
      <HeroComponent
        eyebrow={`Dashboard de trading · ${marketName}`}
        title={`Portafolio ${market === 'US' ? 'USA' : 'México'}`}
        description={`Cotizaciones del mercado en ${market === 'US' ? 'USD' : 'MXN'}; proyecciones y resúmenes en ${currency}.`}
        rightContent={{ type: 'actions', info: [{ label: 'Compras abiertas', value: dashboard.openPurchases, icon: BriefcaseBusiness }], content: <DashboardSwitcher active={market === 'US' ? 'us' : 'mx'} /> }}
      />

      {currency !== requestedDisplayCurrency && (
        <p role="status" className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text-muted">
          No hay un tipo de cambio USD/MXN guardado todavía. Se muestran los importes en la moneda original del mercado; actualiza los precios desde Administración para cargar la tasa.
        </p>
      )}

      <PortfolioOverview currency={currency} currentValue={dashboard.currentValue}
        remainingCost={dashboard.remainingCost} projectedProfit={dashboard.projectedProfit}
        realizedProfit={dashboard.realizedProfit} hasSales={dashboard.hasSales}
        hasQuotes={dashboard.positions.length > 0 && dashboard.positionsWithoutQuote === 0} />



      {dashboard.positionsWithoutQuote > 0 && (
        <p role="status" className="rounded-xl border border-trading-warning/20 bg-trading-warning-soft px-4 py-3 text-sm text-trading-warning">
          {dashboard.positionsWithoutQuote} {dashboard.positionsWithoutQuote === 1 ? 'posición todavía no tiene cotización' : 'posiciones todavía no tienen cotización'}; se excluye de las gráficas de valor actual.
        </p>
      )}

      <div className="grid items-stretch gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <TradingDashboardPerformanceChart positions={dashboard.positions} currency={currency} />
        <TradingDashboardAllocationChart positions={dashboard.positions} currency={currency} />
      </div>

      <TradingDashboardRealizedChart dashboard={dashboard} />

      <section className="overflow-hidden rounded-2xl border border-border bg-background">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
          <div><h2 className="text-sm font-semibold text-foreground">Actividad reciente</h2><p className="mt-0.5 text-xs text-text-muted">Tus últimas compras registradas.</p></div>
          <Link href={operationsHref} className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">Consultar operaciones <ArrowUpRight className="size-3.5" aria-hidden="true" /></Link>
        </div>
        {recentPurchases.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-text-muted">Sin actividad todavía. Tus compras aparecerán aquí.</p>
        ) : (
          <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-3">
            {recentPurchases.map((trade) => (
              <div key={trade.tradeId} className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
                <div className="min-w-0"><p className="truncate text-sm font-semibold text-foreground">{trade.symbol}</p><p className="mt-0.5 text-xs text-text-muted">Compra · {formatDisplayDate(trade.purchaseDate)}</p></div>
                <div className="shrink-0 text-right"><p className="text-sm font-medium tabular-nums text-foreground"><PrivateAmount>{formatMoney(trade.purchaseTotalCost, currency)}</PrivateAmount></p><p className="mt-0.5 text-[11px] text-text-muted">{formatQuantity(trade.quantity)} acciones</p></div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
