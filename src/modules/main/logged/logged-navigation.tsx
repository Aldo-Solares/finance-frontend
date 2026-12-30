'use client'

import Link from 'next/link'
import { CalendarClock, ChartCandlestick, CreditCard, FileText, UserRound } from 'lucide-react'
import { useUserSettings } from '@/modules/user/providers/user-settings-provider'

export function LoggedNavigation() {
  const { userSettings } = useUserSettings()
  const links = [
    { title: 'Estados de cuenta', href: '/debts/statement', icon: FileText },
    { title: 'Próximos pagos', href: '/debts/payments', icon: CalendarClock },
    { title: 'Mis tarjetas', href: '/debts/card', icon: CreditCard },
    ...(userSettings.tradingUsEnabled
      ? [{ title: 'Trading USA', href: '/trading/trade', icon: ChartCandlestick }]
      : []),
    ...(userSettings.tradingMxEnabled
      ? [{ title: 'Trading México', href: '/trading/mx', icon: ChartCandlestick }]
      : []),
    { title: 'Mi perfil', href: '/user', icon: UserRound },
  ]

  return (
    <nav aria-label="Accesos rápidos" className="mt-5 grid grid-cols-2 gap-2 border-t border-white/10 pt-4 sm:flex sm:flex-wrap">
      {links.map(({ title, href, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="flex min-h-11 items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs font-medium text-white/90 transition-colors hover:bg-white/10 focus-visible:outline-primary sm:text-sm"
        >
          <Icon className="size-4 shrink-0 text-[#efb9cc]" aria-hidden />
          {title}
        </Link>
      ))}
    </nav>
  )
}
