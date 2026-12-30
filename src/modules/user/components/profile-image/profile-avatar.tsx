// @/modules/user/components/profile-image/profile-avatar.tsx

'use client'

import Image from 'next/image'
import { useState } from 'react'

import type { ProfileImage } from '@/modules/user/schemas/profile-image.schema'
import type { UserSettings } from '@/modules/user/schemas/user-settings.schema'

import { PROFILE_IMAGE_BACKGROUND_CLASSES } from '@/modules/user/constants/profile-image.constants'

type ProfileAvatarProps = {
  profileImage: ProfileImage | null
  background: UserSettings['profileImageBackground']
  size: 'sm' | 'md' | 'lg' | 'fill' | 'preview' | 'thumbnail'
  shape?: 'circle' | 'rounded'
  fallback?: string
  zoom?: boolean
  mutedBackground?: boolean
}

const sizeClasses = {
  sm: 'h-14 w-14',
  md: 'h-20 w-20',
  lg: 'h-28 w-28',
  fill: 'h-full w-full',
  preview: 'size-24 sm:size-32 lg:size-44 xl:size-48',
  thumbnail: 'size-full',
} as const

const imageSizes = {
  sm: '56px',
  md: '80px',
  lg: '112px',
  fill: '88px',
  preview: '(min-width: 1280px) 192px, (min-width: 1024px) 176px, (min-width: 640px) 128px, 96px',
  thumbnail: '(max-width: 639px) 28vw, 144px',
} as const

const shapeClasses = {
  circle: 'rounded-full',
  rounded: 'rounded-2xl',
} as const

export function ProfileAvatar({
  profileImage,
  background,
  size,
  shape = 'circle',
  fallback,
  zoom = false,
  mutedBackground = false,
}: ProfileAvatarProps) {
  const backgroundClass = PROFILE_IMAGE_BACKGROUND_CLASSES[background]
  const [failedPath, setFailedPath] = useState<string | null>(null)
  const showImage = profileImage !== null && profileImage.imagePath !== failedPath

  return (
    <div
      className={[
        'relative shrink-0 overflow-hidden',
        sizeClasses[size],
        shapeClasses[shape],
        showImage ? backgroundClass : 'border border-border bg-surface',
      ].join(' ')}
    >
      {showImage && mutedBackground && (
        <span aria-hidden className="absolute inset-0 rounded-[inherit] border border-foreground/5 bg-surface/75 transition-colors group-hover:bg-surface/40 group-focus-visible:bg-surface/40" />
      )}
      {showImage && profileImage ? (
        <Image
          src={profileImage.imagePath}
          alt={profileImage.name}
          fill
          sizes={imageSizes[size]}
          className={zoom ? 'scale-110 object-contain' : 'object-contain'}
          onError={() => setFailedPath(profileImage.imagePath)}
        />
      ) : (
        <span className={`flex h-full w-full items-center justify-center font-semibold text-text-muted ${size === 'preview' ? 'text-4xl lg:text-6xl' : 'text-sm'}`}>
          {fallback ?? '?'}
        </span>
      )}
    </div>
  )
}
