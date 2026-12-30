// @/shared/admin/admin-catalog-page.tsx

'use client'

import { Info, Plus, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useUserSettings } from '@/modules/user/providers/user-settings-provider'
import { getAdminLinks } from './admin-links'
import type { ReactNode } from 'react'
import { useState } from 'react'

import { HeroComponent } from '@/shared/components/hero-component'
import { DeleteModal } from '@/shared/modals/delete-modal'

type AdminCatalogMetric = {
  icon: LucideIcon
  label: string
  value: string | number
}

type AdminCatalogHeaderAction = {
  label: string
  icon: LucideIcon
  variant?: 'primary' | 'secondary'
  disabled?: boolean
  onClick: () => void
}

type AdminCatalogItemActions<T> = {
  onEdit: (item: T) => void
  onDelete: (item: T) => void
}

type AdminCatalogPageProps<T> = {
  title: string
  description: string
  createLabel: string
  createDisabled?: boolean
  items: T[]
  metrics?: AdminCatalogMetric[]
  headerActions?: AdminCatalogHeaderAction[]
  notice?: string | null
  emptyIcon: LucideIcon
  emptyTitle: string
  emptyDescription: string
  deleteTitle: string
  deleteConfirmLabel?: string
  deletePendingLabel?: string
  getDeleteDescription: (item: T) => string
  onDelete: (item: T) => Promise<void>
  renderItems: (actions: AdminCatalogItemActions<T>) => ReactNode
  renderCreateDialog: (onClose: () => void) => ReactNode
  renderEditDialog: (item: T, onClose: () => void) => ReactNode
}

export function AdminCatalogPage<T>({
  title,
  description,
  createLabel,
  createDisabled = false,
  items,
  metrics = [],
  headerActions = [],
  notice,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  deleteTitle,
  deleteConfirmLabel,
  deletePendingLabel,
  getDeleteDescription,
  onDelete,
  renderItems,
  renderCreateDialog,
  renderEditDialog,
}: AdminCatalogPageProps<T>) {
  const [creating, setCreating] = useState(false)
  const pathname = usePathname()
  const { userSettings } = useUserSettings()
  const isAdmin = pathname.startsWith('/admin/')
  const links = getAdminLinks(userSettings.tradingUsEnabled || userSettings.tradingMxEnabled)
  const [editingItem, setEditingItem] = useState<T | null>(null)
  const [deletingItem, setDeletingItem] = useState<T | null>(null)

  const handleConfirmDelete = async () => {
    if (!deletingItem) return

    await onDelete(deletingItem)
  }

  return (
    <>
      <section className={isAdmin ? 'w-full min-w-0 space-y-5' : 'w-full space-y-8'}>
        <HeroComponent
          eyebrow="Administración"
          title={title}
          description={description}
          rightContent={{
            type: 'actions',
            info: metrics.map((metric) => ({
              label: metric.label,
              value: metric.value,
              icon: metric.icon,
            })),
            items: [
              {
                label: createLabel,
                icon: Plus,
                variant: 'primary',
                disabled: createDisabled,
                onClick: () => setCreating(true),
              },
            ],
          }}
        />

        {isAdmin && (
          <nav aria-label="Catálogos de administración" className={`grid gap-1 rounded-2xl border border-border bg-background p-1.5 ${links.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
            {links.map(({ href, tab, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? 'page' : undefined}
                className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-xs font-medium text-text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-primary aria-[current=page]:bg-primary-soft aria-[current=page]:font-semibold aria-[current=page]:text-foreground sm:text-sm"
              >
                <Icon aria-hidden className={`hidden size-4 sm:block ${pathname === href ? 'text-primary' : ''}`} />
                {tab}
              </Link>
            ))}
          </nav>
        )}
        {headerActions.length > 0 && (
          <div className="flex flex-wrap justify-end gap-2">
            {headerActions.map(({ label, icon: Icon, disabled, onClick }) => (
              <button key={label} type="button" disabled={disabled} onClick={onClick}
                className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2 hover:border-primary/50 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60 sm:w-auto">
                <Icon aria-hidden className="size-4 text-primary" />
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </div>
        )}
        {notice && (
          <p role="status" className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 text-sm">
            <Info className="size-4 shrink-0 text-primary" aria-hidden />{notice}
          </p>
        )}

        {items.length === 0 ? (
          <AdminCatalogEmptyState
            icon={emptyIcon}
            title={emptyTitle}
            description={emptyDescription}
          />
        ) : (
          renderItems({
            onEdit: setEditingItem,
            onDelete: setDeletingItem,
          })
        )}
      </section>

      {creating && renderCreateDialog(() => setCreating(false))}
      {editingItem !== null &&
        renderEditDialog(editingItem, () => setEditingItem(null))}
      {deletingItem !== null && (
        <DeleteModal
          title={deleteTitle}
          description={getDeleteDescription(deletingItem)}
          confirmLabel={deleteConfirmLabel}
          pendingLabel={deletePendingLabel}
          onClose={() => setDeletingItem(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </>
  )
}

type AdminCatalogEmptyStateProps = {
  icon: LucideIcon
  title: string
  description: string
}

function AdminCatalogEmptyState({
  icon: Icon,
  title,
  description,
}: AdminCatalogEmptyStateProps) {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-border bg-background px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-surface text-text-muted">
        <Icon className="h-6 w-6" />
      </div>

      <h2 className="mt-5 text-base font-semibold text-foreground">{title}</h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-text-muted">
        {description}
      </p>
    </div>
  )
}
