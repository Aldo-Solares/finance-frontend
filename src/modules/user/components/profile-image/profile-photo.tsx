'use client'

import Image from 'next/image'
import { Maximize2, X } from 'lucide-react'
import { useRef } from 'react'
import { PROFILE_IMAGE_BACKGROUND_CLASSES } from '@/modules/user/constants/profile-image.constants'
import { useUserSettings } from '@/modules/user/providers/user-settings-provider'
import type { User } from '@/modules/user/schemas/user.schema'
import type { UserSettings } from '@/modules/user/schemas/user-settings.schema'
import { ProfileAvatar } from './profile-avatar'

type ProfilePhotoProps = {
  user: Pick<User, 'profileImage' | 'name'>
  size?: 'md' | 'preview'
  background?: UserSettings['profileImageBackground']
}

export function ProfilePhoto({ user, size = 'md', background: customBackground }: ProfilePhotoProps) {
  const { userSettings } = useUserSettings()
  const dialog = useRef<HTMLDialogElement>(null)
  const background = customBackground ?? userSettings.profileImageBackground
  const avatar = (
    <ProfileAvatar
      profileImage={user.profileImage}
      background={background}
      size={size}
      fallback={user.name.charAt(0).toUpperCase()}
    />
  )
  if (!user.profileImage) return avatar

  return (
    <>
      <button
        type="button"
        className="group relative shrink-0 cursor-zoom-in rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        aria-label="Ampliar foto de perfil"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        {avatar}
        <span className={[
          'absolute right-0 bottom-0 grid place-items-center rounded-full border border-white/20 bg-[#202020] text-white transition-transform group-hover:scale-110',
          size === 'preview' ? 'size-8 shadow-sm lg:right-2 lg:bottom-2 lg:size-10' : 'size-6',
        ].join(' ')}>
          <Maximize2 className={size === 'preview' ? 'size-4' : 'size-3'} aria-hidden />
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Foto de perfil"
        onCancel={event => event.stopPropagation()}
        className="fixed inset-0 m-auto w-[min(88vw,78dvh,34rem)] overflow-hidden rounded-3xl bg-transparent shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close()
        }}
      >
        <div className={`relative aspect-square ${PROFILE_IMAGE_BACKGROUND_CLASSES[background]}`}>
          <Image
            src={user.profileImage.imagePath}
            alt={user.profileImage.name}
            fill
            sizes="(max-width: 620px) 88vw, 544px"
            className="object-contain"
          />
          <button
            type="button"
            aria-label="Cerrar foto"
            onClick={() => dialog.current?.close()}
            className="absolute top-3 right-3 grid size-10 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80 focus-visible:outline-2"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
      </dialog>
    </>
  )
}
