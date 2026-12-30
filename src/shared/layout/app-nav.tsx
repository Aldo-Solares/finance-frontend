// @/shared/layout/app-nav.tsx
'use client'

import {
  ChartCandlestick, ChartNoAxesCombined, ChartPie, ChevronDown, FileText,
  HandCoins, House, Settings,
  Settings2, UsersRound, WalletCards, type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'

import { getAdminLinks } from '@/shared/admin/admin-links'
import { USER_ROLE } from '@/modules/user/constants/user.constants'
import { useUserSettings } from '@/modules/user/providers/user-settings-provider'
import type { User } from '@/modules/user/schemas/user.schema'

type NavLink = { href: string; label: string; icon: LucideIcon }
type NavGroup = { id: string; label: string; icon: LucideIcon; links: NavLink[] }
type AppNavProps = { user: User; onClose?: () => void }

const directLinks: NavLink[] = [
  { href: '/main', label: 'Inicio', icon: House },
  { href: '/dashboard', label: 'Dashboard', icon: ChartPie },
]

const cards: NavGroup = {
  id: 'debts',
  label: 'Tarjetas',
  icon: WalletCards,
  links: [
    { href: '/debts/statement', label: 'Estados de cuenta', icon: FileText },
    { href: '/debts/payments', label: 'Próximos pagos', icon: HandCoins },
    { href: '/debts/card', label: 'Mis tarjetas', icon: WalletCards },
    { href: '/debts/debtors', label: 'Deudores', icon: UsersRound },
  ],
}

function getGroups(admin: boolean, us: boolean, mx: boolean): NavGroup[] {
  const groups = [cards]
  if (us || mx) {
    const links: NavLink[] = []
    if (us) links.push({ href: '/trading/trade', label: 'Estados Unidos', icon: ChartCandlestick })
    if (mx) links.push({ href: '/trading/mx', label: 'México', icon: ChartCandlestick })
    groups.push({ id: 'trading', label: 'Trading', icon: ChartNoAxesCombined, links })
  }
  if (admin) {
    const links = getAdminLinks(us || mx)
    groups.push({ id: 'admin', label: 'Administración', icon: Settings2, links })
  }
  return groups
}

export function AppNav({ user, onClose }: AppNavProps) {
  const pathname = usePathname()
  const { userSettings } = useUserSettings()
  const groups = getGroups(user.role === USER_ROLE.ADMIN, userSettings.tradingUsEnabled, userSettings.tradingMxEnabled)
  const drawer = Boolean(onClose)
  const nav = useRef<HTMLElement>(null)
  const prefix = useId()
  const active = (href: string) => pathname === href || pathname.startsWith(href + '/')
  const current = groups.find(group => group.links.length > 1 && group.links.some(link => active(link.href)))?.id
  const [open, setOpen] = useState<string | null>(drawer ? current ?? null : null)

  useEffect(() => {
    if (drawer || !open) return
    function outside(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setOpen(null)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [drawer, open])

  function itemClass(selected: boolean, nested = false) {
    return [
      'flex cursor-pointer items-center rounded-lg font-medium transition-colors focus-visible:outline-primary',
      drawer || nested ? 'w-full gap-3 px-3 py-2.5 text-sm' : 'h-10 gap-2 px-3 text-sm',
      selected ? 'bg-primary/15 text-[#efb9cc]' : 'text-white/75 hover:bg-white/[0.05] hover:text-white',
    ].join(' ')
  }

  function renderLink({ href, label, icon: Icon }: NavLink, nested = false) {
    return (
      <Link
        key={href}
        href={href}
        aria-current={active(href) ? 'page' : undefined}
        className={itemClass(active(href), nested)}
        onClick={() => {
          setOpen(null)
          onClose?.()
        }}
      >
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {label}
      </Link>
    )
  }

  return (
    <nav
      ref={nav}
      aria-label="Principal"
      className={drawer ? 'mt-5 space-y-1' : 'hidden items-center gap-1 xl:flex'}
      onBlur={event => {
        if (!drawer && !event.currentTarget.contains(event.relatedTarget)) setOpen(null)
      }}
      onKeyDown={event => {
        if (event.key !== 'Escape') return
        if (open) {
          event.preventDefault()
          nav.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus()
          setOpen(null)
        } else {
          onClose?.()
        }
      }}
    >
      {directLinks.map(link => renderLink(link))}
      {groups.map(({ id, icon: Icon, label, links }) => {
        if (id === 'trading' && links.length === 1) {
          return renderLink({ ...links[0], label: 'Trading ' + (userSettings.tradingUsEnabled ? 'USA' : 'México') })
        }
        const expanded = open === id
        const panelId = prefix + '-' + id
        return (
          <div key={id} className="relative">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={panelId}
              className={itemClass(expanded || current === id)}
              onClick={() => setOpen(expanded ? null : id)}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {label}
              <ChevronDown aria-hidden="true" className={'ml-auto size-4 opacity-60 transition-transform ' + (expanded ? 'rotate-180' : '')} />
            </button>
            <div
              id={panelId}
              hidden={!expanded}
              className={drawer
                ? 'my-1 ml-5 space-y-0.5 border-l border-white/10 pl-2'
                : 'absolute left-0 top-full z-50 mt-2 w-60 rounded-xl border border-white/10 bg-[#111111] p-1.5 shadow-lg shadow-black/25'}
            >
              {links.map(link => renderLink(link, true))}
            </div>
          </div>
        )
      })}
      {drawer && (
        <div className="mt-3 border-t border-white/10 pt-3">
          {renderLink({ href: '/user/settings', label: 'Configuración', icon: Settings })}
        </div>
      )}
    </nav>
  )
}
