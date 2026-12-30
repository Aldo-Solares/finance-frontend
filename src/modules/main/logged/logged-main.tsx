// @/modules/main/logged/logged-main.tsx

import Link from 'next/link'
import { ArrowUpRight, ChartPie } from 'lucide-react'
import { ProfilePhoto } from '@/modules/user/components/profile-image/profile-photo'
import { getDashboardPeriodLabel } from '@/modules/dashboard/debts/utils/debt-dashboard-formatters'

import type { DebtDashboard } from '@/modules/dashboard/debts/schemas/debt-dashboard.schema'
import type { Card } from '@/modules/debts/card/schemas/card.schema'
import { DebtDashboardOverview } from '@/modules/dashboard/debts/views/debt-dashboard-overview'
import { DebtDashboardStatements } from '@/modules/dashboard/debts/views/debt-dashboard-statements'
import type { User } from '@/modules/user/schemas/user.schema'

import { LoggedNavigation } from './logged-navigation'

type LoggedMainProps = {
  user: User
  dashboard: DebtDashboard
  cards: Card[]
}

export function LoggedMain({
  user,
  dashboard,
  cards,
}: LoggedMainProps) {
  return (
    <section className="flex min-w-0 w-full flex-col gap-6">
      <header className="rounded-3xl bg-[#111111] bg-linear-to-r from-primary/15 via-transparent to-primary/5 p-5 text-white sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <ProfilePhoto user={{ name: user.name, profileImage: user.profileImage }} />
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#efb9cc]">
                {getDashboardPeriodLabel(dashboard.year, dashboard.month)}
              </p>
              <h1 className="mt-1 wrap-anywhere text-2xl font-semibold tracking-tight sm:text-3xl">
                Hola, {user.name}
              </h1>
            </div>
          </div>
          <Link href="/dashboard" className="inline-flex h-11 w-full items-center justify-center gap-3 rounded-xl bg-white px-4 text-sm font-medium text-[#171417] hover:bg-[#f8e4ec] sm:w-auto">
            <ChartPie className="size-4" aria-hidden />
            Ver dashboard
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
        <LoggedNavigation />
      </header>

      <DebtDashboardOverview dashboard={dashboard} cards={cards} />

      <DebtDashboardStatements
        statements={dashboard.statements}
        cards={cards}
        limit={3}
      />
    </section>
  )
}
