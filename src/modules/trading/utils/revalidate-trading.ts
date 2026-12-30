import { revalidatePath } from 'next/cache'

export function revalidateTrading() {
  revalidatePath('/trading/trade')
  revalidatePath('/trading/mx')
}
