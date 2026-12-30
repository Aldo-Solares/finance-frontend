// @/modules/user/components/profile-image/profile-image-selector.tsx

'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { Check, Images, LoaderCircle, Palette, Sparkle, Trash2 } from 'lucide-react'

import {
  removeCurrentUserProfileImageAction,
  updateCurrentUserProfileImageAction,
} from '@/modules/user/actions/user.actions'
import { updateProfileImageBackgroundAction } from '@/modules/user/actions/user-settings.actions'
import {
  PROFILE_IMAGE_BACKGROUND_CLASSES,
  PROFILE_IMAGE_BACKGROUND_LABELS,
  PROFILE_IMAGE_BACKGROUNDS,
} from '@/modules/user/constants/profile-image.constants'
import { useUserSettings } from '@/modules/user/providers/user-settings-provider'
import type { ProfileImage } from '@/modules/user/schemas/profile-image.schema'
import type { User } from '@/modules/user/schemas/user.schema'
import type { UserSettings } from '@/modules/user/schemas/user-settings.schema'
import { FormErrorToast } from '@/shared/components/form-error-toast.component'

import { ProfileAvatar } from './profile-avatar'
import { ProfilePhoto } from './profile-photo'

type ProfileImageSelectorProps = {
  user: User
  profileImages: ProfileImage[]
}

type Background = UserSettings['profileImageBackground']
type Change = { image: ProfileImage | null } | { background: Background }

const initialState = { success: false, message: null, data: null }

async function saveChange(change: Change) {
  const data = new FormData()
  if ('background' in change) {
    data.set('profileImageBackground', change.background)
    return updateProfileImageBackgroundAction(initialState, data)
  }

  if (!change.image) return removeCurrentUserProfileImageAction()

  data.set('profileImageId', String(change.image.profileImageId))
  return updateCurrentUserProfileImageAction(initialState, data)
}

export function ProfileImageSelector({ user, profileImages }: ProfileImageSelectorProps) {
  const { userSettings } = useUserSettings()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [selection, preview] = useOptimistic({
    image: user.profileImage,
    background: userSettings.profileImageBackground,
  })
  const { image, background } = selection

  function select(change: Change) {
    setError(null)
    startTransition(async () => {
      preview({ ...selection, ...change })
      try {
        const result = await saveChange(change)
        if (!result.success) setError(result.message ?? 'No se pudo guardar el cambio.')
      } catch {
        setError('No se pudo guardar el cambio. Vuelve a intentarlo.')
      }
    })
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
      <aside
        aria-label="Tu imagen de perfil"
        className="grid min-w-0 rounded-3xl border border-border bg-background shadow-sm shadow-black/[0.025] sm:grid-cols-2 lg:sticky lg:top-5 lg:grid-cols-1"
      >
        <div className="relative isolate flex min-w-0 items-center gap-5 p-5 sm:flex-col sm:justify-center sm:gap-4 sm:text-center lg:px-6 lg:pt-9 lg:pb-6">
          <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden rounded-t-3xl sm:rounded-tr-none sm:rounded-bl-3xl lg:rounded-tr-3xl lg:rounded-bl-none">
            <div className={`absolute inset-0 opacity-30 transition-colors ${PROFILE_IMAGE_BACKGROUND_CLASSES[background]}`} />
            <div className="absolute inset-0 bg-linear-to-r from-transparent to-background sm:bg-linear-to-b" />
            <div className="absolute -top-24 left-1/2 hidden size-96 -translate-x-1/2 rounded-full border border-foreground/5 sm:block lg:-top-16" />
            <div className="absolute -top-12 left-1/2 hidden size-72 -translate-x-1/2 rounded-full border border-foreground/5 sm:block lg:-top-4" />
            <Sparkle className="absolute top-12 left-[15%] hidden size-5 fill-primary/20 text-primary/70 sm:block" />
            <Sparkle className="absolute top-24 right-[11%] hidden size-3.5 fill-primary/20 text-primary/70 sm:block" />
          </div>

          <div className="shrink-0 rounded-full bg-background p-1 shadow-lg shadow-black/10 lg:p-1.5">
            <ProfilePhoto user={{ name: user.name, profileImage: image }} background={background} size="preview" />
          </div>
          <div className="min-w-0 max-w-full">
            <h2 className="wrap-anywhere text-lg font-semibold tracking-tight text-foreground" aria-live="polite">
              {image?.name ?? 'Sin imagen'}
            </h2>
            <div role="status" className="mt-1 flex min-h-8 items-center text-xs text-text-muted sm:justify-center">
              {pending ? (
                <span className="inline-flex items-center gap-2">
                  <LoaderCircle className="size-3.5 animate-spin" aria-hidden /> Guardando…
                </span>
              ) : image ? (
                <button
                  type="button"
                  onClick={() => select({ image: null })}
                  className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg text-text-muted transition-colors hover:text-trading-negative focus-visible:outline-primary"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                  Quitar imagen
                </button>
              ) : (
                <span>Se muestra tu inicial.</span>
              )}
            </div>
          </div>
        </div>

        <section className="mx-5 flex flex-col justify-center border-t border-border py-5 sm:mx-0 sm:my-5 sm:border-t-0 sm:border-l sm:px-5 sm:py-0 lg:mx-6 lg:my-0 lg:border-t lg:border-l-0 lg:px-0 lg:py-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 id="profile-background" className="flex items-center gap-2 text-sm font-semibold">
              <Palette className="size-4 text-primary" aria-hidden />
              Color de fondo
            </h3>
            <span className="text-xs text-text-muted">{PROFILE_IMAGE_BACKGROUND_LABELS[background]}</span>
          </div>
          <div role="group" aria-labelledby="profile-background" className="flex flex-wrap justify-center">
            {PROFILE_IMAGE_BACKGROUNDS.map(color => {
              const selected = color === background
              return (
                <button
                  type="button"
                  key={color}
                  aria-label={PROFILE_IMAGE_BACKGROUND_LABELS[color]}
                  title={PROFILE_IMAGE_BACKGROUND_LABELS[color]}
                  aria-pressed={selected}
                  disabled={pending}
                  onClick={() => !selected && select({ background: color })}
                  className="group grid h-11 basis-1/6 cursor-pointer place-items-center rounded-xl focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-wait"
                >
                  <span className={[
                    'grid size-7 place-items-center rounded-full border border-foreground/15 transition-transform motion-safe:group-hover:scale-110 sm:size-8',
                    PROFILE_IMAGE_BACKGROUND_CLASSES[color],
                    selected ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background' : '',
                  ].join(' ')}>
                    {selected && (
                      <Check strokeWidth={3} className={`size-4 ${color === 'BLACK' ? 'text-white' : 'text-neutral-900'}`} aria-hidden />
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
        <FormErrorToast message={error} />
      </aside>

      <section aria-labelledby="gallery-title" className="min-w-0 rounded-3xl border border-border bg-background p-4 shadow-sm shadow-black/[0.025] sm:p-6">
        <h2 id="gallery-title" className="mb-5 flex items-center gap-2.5 text-lg font-semibold tracking-tight text-foreground">
          <Images className="size-5 text-primary" aria-hidden />
          Galería
        </h2>
        {profileImages.length === 0 ? (
          <p role="status" className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-text-muted">
            No hay imágenes disponibles.
          </p>
        ) : (
          <div className="grid grid-cols-3 items-start gap-x-3 gap-y-4 sm:grid-cols-5 sm:gap-x-4 sm:gap-y-5 lg:grid-cols-[repeat(auto-fill,minmax(7.25rem,1fr))]">
            {profileImages.map(item => {
              const selected = image?.profileImageId === item.profileImageId
              return (
                <button
                  key={item.profileImageId}
                  type="button"
                  title={item.name}
                  aria-label={`Seleccionar ${item.name}`}
                  aria-pressed={selected}
                  disabled={pending}
                  onClick={() => !selected && select({ image: item })}
                  className="group min-w-0 cursor-pointer rounded-2xl text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:cursor-wait"
                >
                  <div className={`relative aspect-square rounded-2xl transition-transform motion-safe:group-hover:-translate-y-0.5 ${selected ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`}>
                    <ProfileAvatar
                      profileImage={item}
                      background={background}
                      mutedBackground={!selected}
                      size="thumbnail"
                      shape="rounded"
                      fallback={item.name.charAt(0)}
                    />
                    {selected && (
                      <span className="absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full bg-foreground text-background shadow-sm sm:size-6">
                        <Check className="size-3.5" strokeWidth={3} aria-hidden />
                      </span>
                    )}
                  </div>
                  <span className={`mt-2 line-clamp-2 wrap-anywhere text-xs leading-4 ${selected ? 'font-semibold text-primary' : 'font-medium text-text-muted group-hover:text-foreground'}`}>
                    {item.name}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
