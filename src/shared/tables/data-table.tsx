// @/shared/tables/data-table.tsx
import type { ReactNode } from 'react'

type DataTableViewportProps = {
  children: ReactNode
  ariaLabel: string
  minWidthClassName: string
  viewportClassName?: string
}

export function DataTableViewport({
  children,
  ariaLabel,
  minWidthClassName,
  viewportClassName = 'overflow-x-auto overscroll-x-contain',
}: DataTableViewportProps) {
  return (
    <div className={viewportClassName}>
      <table
        aria-label={ariaLabel}
        className={[
          'w-full border-separate border-spacing-0 text-sm',
          minWidthClassName,
        ].join(' ')}
      >
        {children}
      </table>
    </div>
  )
}

type DataTableHeaderCellProps = {
  children: ReactNode
  align?: 'left' | 'center' | 'right'
  className?: string
  variant?: 'default' | 'refined'
}

export function DataTableHeaderCell({
  children,
  align = 'left',
  className = '',
  variant = 'default',
}: DataTableHeaderCellProps) {
  const alignment = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  }[align]

  return (
    <th
      scope="col"
      className={[
        'sticky top-0 z-10 whitespace-nowrap border-b border-border backdrop-blur',
        variant === 'refined'
          ? 'h-14 bg-surface/80 px-4 py-3 text-xs font-semibold tracking-normal text-foreground align-middle'
          : 'bg-surface/95 px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-text-muted',
        alignment,
        className,
      ].join(' ')}
    >
      {children}
    </th>
  )
}
