// @/app/(protected)/user/settings/page.tsx

import { UserSettings } from '@/modules/user/components/user-settings'
import { getCurrentUserSettings } from '@/modules/user/services/user-settings.service'
import { HeroComponent } from '@/shared/components/hero-component'
import { findAllDebtors } from '@/modules/debts/debtor/services/debtor.service'
import { findAllUserCards } from '@/modules/debts/user-card/services/user-card.service'

export default async function Page() {
  const [userSettings, debtors, cards] = await Promise.all([
    getCurrentUserSettings(), findAllDebtors(), findAllUserCards(),
  ])

  return (
    <section className="w-full space-y-8">
      <HeroComponent
        eyebrow="Cuenta"
        title="Preferencias"
        description="Configura las preferencias de tu cuenta."
      />

      <UserSettings userSettings={userSettings} debtors={debtors} cards={cards} />
    </section>
  )
}
