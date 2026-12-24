// @/modules/user/actions/payment-reminders.actions.ts
'use server'

import { getPaymentReminders } from '@/modules/user/services/user-settings.service'

export async function getPaymentRemindersAction() {
  return getPaymentReminders()
}
