// @/modules/dashboard/shared/dashboard-switcher.tsx

'use client'

import Link from 'next/link'
import { useUserSettings } from '@/modules/user/providers/user-settings-provider'

const dashboards = [
  { label: 'Deudas', href: '/dashboard' },
  { label: 'USA', href: '/dashboard/usa' },
  { label: 'México', href: '/dashboard/mexico' },
]

type DashboardSwitcherProps = {
  active: 'debts' | 'us' | 'mx'
}

export function DashboardSwitcher({ active }: DashboardSwitcherProps) {
  const { userSettings } = useUserSettings()
  const activeHref =
    active === 'debts'
      ? '/dashboard'
      : active === 'us'
        ? '/dashboard/usa'
        : '/dashboard/mexico'
  const visibleDashboards = dashboards.filter(
    (dashboard) =>
      dashboard.href === '/dashboard' ||
      (dashboard.href === '/dashboard/usa' && userSettings.tradingUsEnabled) ||
      (dashboard.href === '/dashboard/mexico' && userSettings.tradingMxEnabled),
  )

  return (
    <nav
      aria-label="Cambiar dashboard"
      className="inline-flex max-w-full items-center gap-1 rounded-xl border border-white/[0.09] bg-white/[0.035] p-1"
    >
      {visibleDashboards.map((dashboard) => {
        const isActive = dashboard.href === activeHref
        return (
          <Link
            key={dashboard.href}
            href={dashboard.href}
            aria-current={isActive ? 'page' : undefined}
            className={[
              'relative inline-flex h-9 shrink-0 items-center justify-center rounded-lg px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:text-[13px]',
              isActive
                ? 'bg-white/[0.11] text-white shadow-sm'
                : 'text-white/50 hover:bg-white/[0.06] hover:text-white/80',
            ].join(' ')}
          >
            {dashboard.label}
            {isActive && (
              <span
                className="absolute inset-x-3 -bottom-1 h-0.5 rounded-full bg-primary"
                aria-hidden="true"
              />
            )}
          </Link>
        )
      })}
    </nav>
  )
}
