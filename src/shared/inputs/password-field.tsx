// @/shared/inputs/password-field.tsx

'use client'

import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { useState } from 'react'

type PasswordFieldProps = {
  id: string
  name: string
  label: string
  placeholder?: string
  autoComplete?: string
  hideRequiredIndicator?: boolean
  required?: boolean
  showRequirements?: boolean
}

export function PasswordField({
  id,
  name,
  label,
  placeholder,
  autoComplete,
  required = false,
  hideRequiredIndicator = false,
  showRequirements = false,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  const [password, setPassword] = useState('')

  const requirements = [
    {
      label: 'Al menos 8 caracteres',
      valid: password.length >= 8,
    },
    {
      label: 'Una letra mayúscula',
      valid: /[A-Z]/.test(password),
    },
    {
      label: 'Una letra minúscula',
      valid: /[a-z]/.test(password),
    },
    {
      label: 'Un número',
      valid: /\d/.test(password),
    },
  ]

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-semibold text-foreground">
        {label}{required && !hideRequiredIndicator && <span className="ml-1 text-trading-negative" aria-hidden="true">*</span>}
      </label>

      <div className="relative">
        <LockKeyhole
          aria-hidden="true"
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
        />

        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          required={required}
          placeholder={placeholder}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={[
            'h-11 w-full rounded-xl border border-border bg-surface',
            'px-10 pr-11 text-sm text-foreground outline-none',
            'transition-all duration-200',
            'placeholder:text-text-muted',
            'focus:border-primary focus:bg-background',
            'focus:ring-4 focus:ring-primary/[0.08]',
          ].join(' ')}
        />

        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          aria-pressed={visible}
          className={[
            'absolute inset-y-0 right-0 flex w-11 items-center',
            'justify-center text-text-muted transition-colors',
            'hover:text-primary',
            'focus:outline-none focus-visible:text-primary',
          ].join(' ')}
        >
          {visible ? (
            <Eye aria-hidden="true" className="h-5 w-5" />
          ) : (
            <EyeOff aria-hidden="true" className="h-5 w-5" />
          )}
        </button>
      </div>

      {showRequirements && password && (
        <div className="space-y-1.5 pt-1">
          {requirements.map((requirement) => (
            <p
              key={requirement.label}
              className={[
                'flex items-center gap-2 text-xs transition-colors',
                requirement.valid ? 'text-primary' : 'text-text-muted',
              ].join(' ')}
            >
              <span
                className={[
                  'flex size-4 items-center justify-center rounded-full border text-[10px]',
                  requirement.valid
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border',
                ].join(' ')}
              >
                {requirement.valid ? '✓' : ''}
              </span>

              {requirement.label}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
