// @/modules/user/components/private-amount.component.tsx
'use client'

import { useUserSettings } from '@/modules/user/providers/user-settings-provider'

export function PrivateAmount({ children }: { children: string | number }) {
  const { userSettings } = useUserSettings()
  return <>{userSettings.hideAmounts ? '••••••' : children}</>
}

export function PrivateSvgAmount({ children, ...props }: React.SVGProps<SVGTextElement> & { children: string | number }) {
  const { userSettings } = useUserSettings()
  return <text {...props}>{userSettings.hideAmounts ? '••••' : children}</text>
}

export function PrivateAmountTitle({ children }: { children: string }) {
  const { userSettings } = useUserSettings()
  return <title>{userSettings.hideAmounts ? 'Importe oculto' : children}</title>
}
