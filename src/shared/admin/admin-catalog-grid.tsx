// @/shared/admin/admin-catalog-grid.tsx

import type { ReactNode } from 'react'

type AdminCatalogGridProps = {
  children: ReactNode
  variant?: keyof typeof layouts
}

const layouts = {
  default: 'sm:grid-cols-2 xl:grid-cols-3',
  gallery: 'grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(12rem,1fr))]',
  cards: 'grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))]',
  records: 'grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))]',
}

export function AdminCatalogGrid({ children, variant = 'default' }: AdminCatalogGridProps) {
  return <div className={`grid gap-4 ${layouts[variant]}`}>{children}</div>
}
