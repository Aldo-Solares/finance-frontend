// @/shared/admin/admin-catalog-item.tsx

'use client'

import Image from 'next/image'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { RecordActionsComponent } from '@/shared/components/record-actions.component'

type AdminCatalogItemProps = {
  title: string
  layout?: 'card' | 'portrait' | 'record'
  subtitle?: string
  subtitleClassName?: string
  icon?: LucideIcon
  iconClassName?: string
  image?: {
    src: string
    alt: string
  }
  details?: ReactNode
  editLabel: string
  deleteLabel: string
  onEdit: () => void
  onDelete?: () => void
  onVisibilityToggle?: () => void
  isVisible?: boolean
  hideNotes?: boolean
}

export function AdminCatalogItem({
  title,
  layout,
  subtitle,
  subtitleClassName = layout ? 'mt-1 text-xs text-text-muted' : 'mt-1 truncate text-[10px] font-medium uppercase tracking-[0.12em] text-text-muted',
  icon: Icon,
  iconClassName = 'text-primary',
  image,
  details,
  editLabel,
  deleteLabel,
  onEdit,
  onDelete,
  onVisibilityToggle,
  isVisible,
  hideNotes = true,
}: AdminCatalogItemProps) {
  const record = !layout || layout === 'record'
  const portrait = layout === 'portrait'
  return (
    <article className={layout
      ? "group flex min-w-0 flex-col rounded-2xl border border-border bg-background p-3 shadow-sm shadow-black/[0.025] transition-colors hover:border-primary/40 sm:p-4"
      : "min-w-0 rounded-[1.5rem] border border-border bg-background p-5 transition-all duration-300 hover:border-primary/20 hover:shadow-sm"}>
      <div className={record ? 'flex items-center gap-3' : 'flex flex-1 flex-col gap-3'}>
        <div className={[
          'relative grid shrink-0 place-items-center overflow-hidden rounded-xl',
          !layout ? 'size-11 rounded-2xl bg-primary-soft' : record ? 'size-12 bg-primary-soft' : 'bg-linear-to-br from-primary-soft to-surface',
          portrait ? 'aspect-square sm:aspect-[4/3]' : '',
          layout === 'card' ? 'h-36' : '',
        ].join(' ')}>
          {image ? (
            <Image src={image.src} alt={image.alt} fill
              sizes={record ? '48px' : '240px'}
              className={`object-contain motion-safe:transition-transform motion-safe:group-hover:scale-105 ${layout === 'card' ? 'p-4 drop-shadow-md' : 'p-1.5'}`} />
          ) : Icon && (
            <Icon aria-hidden className={`${iconClassName} ${!layout ? 'size-4' : record ? 'size-5' : 'size-12'}`} />
          )}
        </div>
        <div className={`flex min-w-0 flex-1 items-center justify-between gap-2 ${portrait ? 'flex-col text-center' : ''}`}>
          <div className="min-w-0 max-w-full wrap-anywhere">
            <h3 className="text-sm font-semibold tracking-tight text-foreground">{title}</h3>
            {subtitle && <p className={subtitleClassName}>{subtitle}</p>}
          </div>
          <RecordActionsComponent
            hideNotes={hideNotes}
            editLabel={editLabel}
            deleteLabel={deleteLabel}
            onEdit={onEdit}
            onDelete={onDelete}
            onVisibilityToggle={onVisibilityToggle}
            isVisible={isVisible}
          />
        </div>
      </div>
      {details && <div className="mt-3 border-t border-border pt-3">{details}</div>}
    </article>
  )
}
