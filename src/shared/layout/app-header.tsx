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
      <header className="relative z-40 shrink-0 border-b border-white/[0.07] bg-[#111111] text-white">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <span
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at bottom right, color-mix(in srgb, var(--primary) 16%, transparent), transparent 68%)',
            }}
          />
        </div>
        <div className="relative z-10 flex h-18 w-full items-center px-6 lg:px-10">
          <div className="flex min-w-0 flex-1 items-center">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir navegación"
              className={[
                'mr-4 flex h-9 w-9 shrink-0 items-center justify-center',
                'rounded-lg border border-white/[0.08] bg-white/[0.035]',
                'text-white/60 transition-all duration-200',
                'hover:border-primary/30 hover:bg-primary/[0.08]',
                'hover:text-primary',
                'focus-visible:outline-none focus-visible:ring-2',
                'focus-visible:ring-primary/40',
              ].join(' ')}
            >
              <Menu className="h-5 w-5" />
            </button>

            <AppNav user={user} />
          </div>

          <PaymentReminders />
          <div ref={userMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setUserMenuOpen((current) => !current)}
              aria-label="Abrir menú de usuario"
              aria-expanded={userMenuOpen}
              aria-haspopup="menu"
              className={[
                'flex h-10 w-10 items-center justify-center rounded-full',
                'border border-transparent',
                'transition-all duration-200',
                'hover:border-primary/25 hover:bg-white/[0.05]',
                'focus-visible:outline-none focus-visible:ring-2',
                'focus-visible:ring-primary/40',
              ].join(' ')}
            >
              <ProfileAvatar
                profileImage={user.profileImage}
                background={userSettings.profileImageBackground}
                size="sm"
                fallback={user.name.charAt(0).toUpperCase()}
              />
            </button>

            {userMenuOpen && (
              <div
                role="menu"
                className={[
                  'absolute right-0 top-[calc(100%+0.75rem)] z-50 w-72',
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
      </header>

      <AppNavDrawer
        user={user}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </>
  )
}
