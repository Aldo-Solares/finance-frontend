// @/app/(protected)/(admin)/layout.tsx

import type { ReactNode } from 'react'
import { requireAdmin } from '@/core/auth/require-admin'

type AdminLayoutProps = {
  children: ReactNode
}

export default async function AdminLayout({
  children,
}: AdminLayoutProps) {
  await requireAdmin()

  return children
}