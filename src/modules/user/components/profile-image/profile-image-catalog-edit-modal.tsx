// @/modules/user/components/profile-image/profile-image-catalog-edit-modal.tsx

'use client'

import { FormWindow } from '@/shared/modals/form-window.component'

import { FormErrorToast } from '@/shared/components/form-error-toast.component'
import Image from 'next/image'
import { useActionState, useEffect } from 'react'
import { useFormStatus } from 'react-dom'
import { LoaderCircle, Pencil } from 'lucide-react'

import type { ActionState } from '@/core/utils/action-state'
import { updateProfileImageAction } from '@/modules/user/actions/profile-image.actions'
import type { ProfileImage } from '@/modules/user/schemas/profile-image.schema'

type ProfileImageCatalogEditModalProps = {
  profileImage: ProfileImage
  onClose: () => void
}

const initialState: ActionState<ProfileImage> = {
  success: false,
  message: null,
  data: null,
}

export function ProfileImageCatalogEditModal({
  profileImage,
  onClose,
}: ProfileImageCatalogEditModalProps) {
  const [state, action] = useActionState(updateProfileImageAction, initialState)

  useEffect(() => {
    if (state.success) {
      onClose()
    }
  }, [state.success, onClose])

  return (
    <FormWindow title="Editar imagen de perfil" description="Actualiza los datos de la imagen de perfil." mode="edit" onClose={onClose}>
        <form noValidate action={action}>
          <div className="space-y-5 p-6">
            <input
              type="hidden"
              name="profileImageId"
              value={profileImage.profileImageId}
            />

            <div>
              <label
                htmlFor="profileImageName"
                className="mb-2 block text-sm font-semibold text-foreground"
              >Nombre <span className="text-trading-negative" aria-hidden="true">*</span></label>

              <input
                id="profileImageName"
                name="name"
                type="text"
                required
                maxLength={100}
                defaultValue={profileImage.name}
                className={[
                  'h-11 w-full rounded-xl border border-border bg-surface px-4',
                  'text-sm text-foreground outline-none',
                  'placeholder:text-text-muted',
                  'transition-all duration-200',
                  'focus:border-primary focus:bg-background',
                  'focus:ring-4 focus:ring-primary/[0.08]',
                ].join(' ')}
              />
            </div>

            <div>
              <label
                htmlFor="profileImageFileName"
                className="mb-2 block text-sm font-semibold text-foreground"
              >Nombre del archivo PNG <span className="text-trading-negative" aria-hidden="true">*</span></label>
              <input
                id="profileImageFileName"
                name="fileName"
                type="text"
                required
                maxLength={255}
                defaultValue={profileImage.fileName}
                placeholder="avatar-azul.png"
                className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm text-foreground outline-none placeholder:text-text-muted focus:border-primary"
              />
              <p className="mt-2 text-xs leading-5 text-text-muted">
                El archivo debe existir en frontend/public/images/profile-images/.
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-text-muted">Imagen</p>

              <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4">
                <Image
                  src={profileImage.imagePath}
                  alt={profileImage.name}
                  width={80}
                  height={80}
                  unoptimized
                  className="h-20 w-20 rounded-2xl object-cover"
                />

                <div>
                  <p className="text-sm font-medium text-foreground">
                    Imagen actual
                  </p>

                  <p className="mt-1 text-xs leading-5 text-text-muted">
                    {profileImage.fileName}
                  </p>
                </div>
              </div>
            </div>

            {!state.success && state.message && <FormErrorToast message={state.message} fieldErrors={state.fieldErrors} />}
          </div>

          <div className="flex justify-end gap-3 border-t border-border bg-surface/50 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className={[
                'cursor-pointer rounded-xl px-4 py-2.5 text-sm',
                'text-text-muted transition-colors',
                'hover:bg-background hover:text-foreground',
              ].join(' ')}
            >
              Cancelar
            </button>

            <SubmitButton />
          </div>
        </form>
    </FormWindow>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className={[
        'inline-flex min-w-36 cursor-pointer items-center justify-center gap-2',
        'rounded-xl bg-primary px-4 py-2.5',
        'text-sm font-semibold text-primary-foreground',
        'shadow-sm transition-all duration-200',
        'hover:bg-primary-hover hover:shadow-md',
        'disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none',
      ].join(' ')}
    >
      {pending ? (
        <LoaderCircle className="h-4 w-4 animate-spin" />
      ) : (
        <Pencil className="h-4 w-4" />
      )}

      {pending ? 'Guardando...' : 'Guardar cambios'}
    </button>
  )
}
