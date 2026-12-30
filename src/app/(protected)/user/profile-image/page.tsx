// @/app/(protected)/user/profile-image/page.tsx

import { ProfileImageSelector } from '@/modules/user/components/profile-image/profile-image-selector'
import { getProfileImages } from '@/modules/user/services/profile-image.service'
import { getCurrentUser } from '@/modules/user/services/user.service'
import { HeroComponent } from '@/shared/components/hero-component'
import { ArrowLeft } from 'lucide-react'

export default async function Page() {
  const [user, profileImages] = await Promise.all([
    getCurrentUser(),
    getProfileImages(),
  ])

  return (
    <section className="w-full min-w-0 space-y-5">
      <HeroComponent
        eyebrow="Cuenta"
        title="Imagen de perfil"
        description="Los cambios se guardan automáticamente."
        rightContent={{
          type: 'actions',
          items: [{ label: 'Volver a mi cuenta', href: '/user', icon: ArrowLeft, variant: 'secondary' }],
        }}
      />

      <ProfileImageSelector user={user} profileImages={profileImages} />
    </section>
  )
}
