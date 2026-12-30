// @/modules/user/actions/user.actions.ts

'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { AUTH_TOKEN_COOKIE } from '@/core/constants/auth.constants'
import {
  actionError,
  validationActionError,
  type ActionState,
  withActionState,
} from '@/core/utils/action-state'
import {
  ChangePasswordRequestSchema,
  UpdateUserRequestSchema,
  type UpdateUserResponse,
  type User,
} from '@/modules/user/schemas/user.schema'
import {
  changePassword,
  removeCurrentUserProfileImage,
  updateCurrentUser,
  updateCurrentUserProfileImage,
} from '@/modules/user/services/user.service'
import { normalizeNullableString } from '@/core/utils/form-data'

// ===================
// UPDATE CURRENT USER
// ===================

export async function updateCurrentUserAction(
  _previousState: ActionState<UpdateUserResponse>,
  formData: FormData,
): Promise<ActionState<UpdateUserResponse>> {
  const parsed = UpdateUserRequestSchema.safeParse({
    name: formData.get('name'),
    lastName: normalizeNullableString(formData.get('lastName')),
    secondLastName: normalizeNullableString(formData.get('secondLastName')),
    email: formData.get('email'),
    currentPassword: formData.get('currentPassword') ?? undefined,
  })

  if (!parsed.success) {
    return validationActionError(parsed.error.issues, 'Los datos del usuario no son válidos')
  }

  return withActionState(async () => {
    const result = await updateCurrentUser(parsed.data)

    revalidatePath('/', 'layout')

    return result
  }, 'No fue posible actualizar el usuario')
}

// ===================
// UPDATE CURRENT USER PROFILE IMAGE
// ===================

export async function updateCurrentUserProfileImageAction(
  _previousState: ActionState<User>,
  formData: FormData,
): Promise<ActionState<User>> {
  const profileImageId = Number(formData.get('profileImageId'))

  if (!Number.isInteger(profileImageId) || profileImageId <= 0) {
    return actionError('La imagen de perfil no es válida')
  }

  return withActionState(async () => {
    const result = await updateCurrentUserProfileImage(profileImageId)

    revalidatePath('/', 'layout')

    return result
  }, 'No fue posible actualizar la imagen de perfil')
}

// ===================
// REMOVE CURRENT USER PROFILE IMAGE
// ===================

export async function removeCurrentUserProfileImageAction(): Promise<ActionState<null>> {
  return withActionState(async () => {
    await removeCurrentUserProfileImage()

    revalidatePath('/', 'layout')

    return null
  }, 'No fue posible eliminar la imagen de perfil')
}

// ===================
// CHANGE PASSWORD
// ===================

export async function changePasswordAction(
  _previousState: ActionState<null>,
  formData: FormData,
): Promise<ActionState<null>> {
  const parsed = ChangePasswordRequestSchema.safeParse({
    currentPassword: formData.get('currentPassword'),
    newPassword: formData.get('newPassword'),
  })

  if (!parsed.success) {
    return validationActionError(parsed.error.issues, 'Los datos de contraseña no son válidos')
  }

  const result = await withActionState(async () => {
    await changePassword(parsed.data)

    return null
  }, 'No fue posible actualizar la contraseña')

  if (!result.success) return result

  const cookieStore = await cookies()
  cookieStore.delete(AUTH_TOKEN_COOKIE)
  redirect('/auth/login')
}
