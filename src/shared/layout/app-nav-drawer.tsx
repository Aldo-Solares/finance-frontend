// @/shared/layout/app-nav-drawer.tsx

'use client'

import { useEffect, useRef } from 'react'
import { AppBrand } from '@/shared/layout/app-brand'
import { LogOut, X } from 'lucide-react'

import { logoutAction } from '@/modules/auth/actions/auth.actions'

import { ProfilePhoto } from '@/modules/user/components/profile-image/profile-photo'

import type { User } from '@/modules/user/schemas/user.schema'

import { AppNav } from '@/shared/layout/app-nav'

type AppNavDrawerProps = {
  user: User
  open: boolean
  onClose: () => void
}

export function AppNavDrawer({ user, open, onClose }: AppNavDrawerProps) {
  const drawer = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = drawer.current
    if (!open || !dialog) return

    const overflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
    }
  }, [open])

  return (
    <dialog
      ref={drawer}
      aria-label="Navegación"
      onCancel={onClose}
      onClick={event => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-full max-w-[370px] border-r border-white/10 bg-[#111111] text-white shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      {open && (
        <div className="flex min-h-full flex-col bg-linear-to-b from-primary/10 to-transparent px-5 py-5">
          <div className="flex items-center justify-between">
            <AppBrand onClick={onClose} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar navegación"
              className={[
                'flex h-9 w-9 items-center justify-center rounded-lg',
                'border border-white/[0.08] bg-white/[0.035] text-white/55',
                'transition-all duration-200',
                'hover:border-primary/30 hover:bg-primary/[0.08]',
                'hover:text-primary',
                'focus-visible:outline-none focus-visible:ring-2',
                'focus-visible:ring-primary/40',
              ].join(' ')}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-6 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <ProfilePhoto user={user} />

            <div className="min-w-0">
              <p className="truncate text-base font-semibold tracking-tight text-white/90">
                {user.name}
                {user.lastName ? ` ${user.lastName}` : ''}
              </p>

              <p className="mt-0.5 truncate text-xs text-white/45">{user.email}</p>
            </div>
          </div>

          <AppNav user={user} onClose={onClose} />

          <div className="mt-auto border-t border-white/[0.08] pt-4">
            <form action={logoutAction}>
              <button
                type="submit"
                className={[
                  'flex w-full cursor-pointer items-center gap-3 rounded-lg',
                  'px-3 py-2.5 text-[13px] font-medium text-white/55',
                  'transition-all duration-200',
                  'hover:bg-primary/[0.08] hover:text-primary',
                  'focus-visible:outline-none focus-visible:ring-2',
                  'focus-visible:ring-primary/40',
                ].join(' ')}
              >
                <LogOut className="h-4 w-4" />
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      )}
    </dialog>
  )
}
