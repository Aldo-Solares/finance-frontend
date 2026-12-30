// @/shared/layout/app-header.tsx

'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ChevronDown, LogOut, Menu, Settings, UserRound } from 'lucide-react'

import { logoutAction } from '@/modules/auth/actions/auth.actions'
import { ProfileAvatar } from '@/modules/user/components/profile-image/profile-avatar'
import { useUserSettings } from '@/modules/user/providers/user-settings-provider'
import { PaymentReminders } from '@/modules/user/components/payment-reminders.component'
import type { User } from '@/modules/user/schemas/user.schema'

import { AppNav } from '@/shared/layout/app-nav'
import { AppNavDrawer } from '@/shared/layout/app-nav-drawer'

type AppHeaderProps = {
  user: User
}

export function AppHeader({ user }: AppHeaderProps) {
  const { userSettings } = useUserSettings()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node

      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <>
      <header className="relative z-40 shrink-0 border-b border-white/10 bg-[#111111] text-white">
        <div className="flex h-16 items-center justify-start gap-4 bg-linear-to-r from-primary/10 via-transparent to-primary/5 px-4 sm:h-17 sm:px-6 lg:px-10">
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen(false)
                setDrawerOpen(true)
              }}
              aria-label="Abrir navegación"
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
              className="grid size-10 place-items-center rounded-xl border border-white/15 bg-white/5 text-white/90 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-primary"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>

          <AppNav user={user} />

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3">
            <PaymentReminders key={`${userSettings.paymentReminderDays}-${userSettings.overduePaymentNotifications}`} />
            <div ref={userMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setUserMenuOpen((current) => !current)}
                aria-label="Abrir menú de usuario"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                className={[
                  'flex size-11 items-center justify-center rounded-full sm:size-12',
                  'ring-2 ring-primary/60 ring-offset-2 ring-offset-[#111111]',
                  'transition-all duration-200',
                  'hover:ring-primary',
                  'focus-visible:outline-none focus-visible:ring-2',
                  'focus-visible:ring-primary/40',
                ].join(' ')}
              >
                <ProfileAvatar
                  profileImage={user.profileImage}
                  background={userSettings.profileImageBackground}
                  size="fill"
                  fallback={user.name.charAt(0).toUpperCase()}
                />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className={[
                    'absolute right-0 top-[calc(100%+0.75rem)] z-50 w-72 max-w-[calc(100vw-2rem)]',
                    'overflow-hidden rounded-2xl',
                    'border border-white/[0.08] bg-[#111111]',
                    'p-2 text-white',
                    'shadow-2xl shadow-black/30',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-3 px-3 py-3">
                    <ProfileAvatar
                      profileImage={user.profileImage}
                      background={userSettings.profileImageBackground}
                      size="md"
                      fallback={user.name.charAt(0).toUpperCase()}
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {user.name} {user.lastName}
                      </p>

                      <p className="mt-1 truncate text-xs text-white/55">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="my-1 h-px bg-white/10" />

                  <Link
                    href="/user"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="group flex items-center gap-3 rounded-xl px-3 py-3 text-white transition-colors hover:bg-white/[0.05]"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05] text-white/60 transition-colors group-hover:bg-primary/[0.12] group-hover:text-primary">
                      <UserRound className="h-4 w-4" />
                    </span>

                    <span className="flex-1 text-sm font-medium">Mi cuenta</span>

                    <ChevronDown className="h-4 w-4 -rotate-90 text-white/40" />
                  </Link>

                  <Link
                    href="/user/settings"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="group flex items-center gap-3 rounded-xl px-3 py-3 text-white transition-colors hover:bg-white/[0.05]"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05] text-white/60 transition-colors group-hover:bg-primary/[0.12] group-hover:text-primary">
                      <Settings className="h-4 w-4" />
                    </span>

                    <span className="flex-1 text-sm font-medium">
                      Configuración
                    </span>

                    <ChevronDown className="h-4 w-4 -rotate-90 text-white/40" />
                  </Link>

                  <div className="my-1 h-px bg-white/10" />

                  <form action={logoutAction}>
                    <button
                      type="submit"
                      role="menuitem"
                      className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/60 transition-colors hover:bg-primary/[0.08] hover:text-primary"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05] transition-colors group-hover:bg-primary/[0.12]">
                        <LogOut className="h-4 w-4" />
                      </span>
                      Cerrar sesión
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <AppNavDrawer
        user={user}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </>
  )
}
