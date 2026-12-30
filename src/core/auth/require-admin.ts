import 'server-only'

import { redirect } from 'next/navigation'
import { USER_ROLE } from '@/modules/user/constants/user.constants'
import { getCurrentUser } from '@/modules/user/services/user.service'

export async function requireAdmin() {
  const user = await getCurrentUser()
  if (user.role !== USER_ROLE.ADMIN) redirect('/forbidden')
}
