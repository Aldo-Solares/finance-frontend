// @/shared/inputs/select-input.tsx

'use client'

import { Check, ChevronDown } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useEffect, useRef, useState } from 'react'
import { useSelectedOptionScroll } from '@/shared/inputs/use-selected-option-scroll'
import { useDropdownPosition } from '@/shared/inputs/use-dropdown-position'

type SelectOption = {
  value: string | number
  label: string
}

type SelectInputProps = {
  id: string
  name: string
  options: readonly SelectOption[]
  value?: string
  defaultValue?: string | number
  placeholder?: string
  required?: boolean
  disabled?: boolean
  onChange?: (value: string) => void
  submitOnChange?: boolean
  className?: string
}

export function SelectInput({
  id,
  name,
  options,
  value,
  defaultValue,
  placeholder = 'Seleccionar...',
  required = false,
  disabled = false,
  onChange,
  submitOnChange = false,
  className = '',
}: SelectInputProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const isControlled = value !== undefined

  const [internalValue, setInternalValue] = useState(
    defaultValue !== undefined ? String(defaultValue) : '',
  )

  const selectedValue = isControlled ? value : internalValue

  const [open, setOpen] = useState(false)
  const position = useDropdownPosition(open, triggerRef, 248)
  const listRef = useSelectedOptionScroll(Boolean(open && position) , selectedValue)
  const previousValueRef = useRef(selectedValue)

  useEffect(() => {
    if (previousValueRef.current === selectedValue) return
    previousValueRef.current = selectedValue
    if (submitOnChange) containerRef.current?.closest('form')?.requestSubmit()
  }, [selectedValue, submitOnChange])

  useEffect(() => {
    if (!open) {
      return
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        !dropdownRef.current?.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [open])

  const selectedOption = options.find(
    (option) => String(option.value) === selectedValue,
  )

  const handleSelect = (option: SelectOption) => {
    const nextValue = String(option.value)

    if (!isControlled) {
      setInternalValue(nextValue)
    }

    setOpen(false)
    onChange?.(nextValue)
  }

  return (
    <div ref={containerRef} className={['relative', className].join(' ')}>
      <input
        type="hidden"
        id={id}
        name={name}
        value={selectedValue}
        required={required}
        readOnly
      />

      {/* ===================
          SELECT
          =================== */}

      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={[
          'group flex h-11 w-full cursor-pointer items-center justify-between',
          'gap-3 rounded-xl border border-border bg-surface px-4',
          'text-left text-sm text-foreground outline-none',
          'transition-all duration-200',
          'hover:border-primary/30 hover:bg-background',
          'focus:border-primary focus:bg-background',
          'focus:ring-4 focus:ring-primary/[0.08]',
          'disabled:cursor-not-allowed disabled:opacity-60',
        ].join(' ')}
      >
        <span
          className={
            selectedOption
              ? 'truncate text-foreground'
              : 'truncate text-text-muted'
          }
        >
          {selectedOption?.label ?? placeholder}
        </span>

        <ChevronDown
          className={[
            'h-4 w-4 shrink-0 text-text-muted',
            'transition-transform duration-200',
            open ? 'rotate-180 text-primary' : '',
          ].join(' ')}
        />
      </button>

      {/* ===================
          OPTIONS
          =================== */}

      {open && position && typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{
              position: 'fixed',
              left: position.left,
              top: position.top,
              bottom: position.bottom,
              width: position.width,
              maxHeight: position.maxHeight,
              zIndex: 1000,
            }}
            className={[
              'overflow-hidden',
              'rounded-2xl border border-border bg-background',
              'text-foreground shadow-xl shadow-foreground/10',
            ].join(' ')}
          >
          <div
            ref={listRef}
            role="listbox"
            aria-labelledby={id}
            style={{ maxHeight: position.maxHeight }}
            className="select-scrollbar overflow-y-auto p-1"
          >
            {options.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-text-muted">
                No hay opciones disponibles.
              </p>
            ) : (
              options.map((option) => {
                const optionValue = String(option.value)
                const selected = optionValue === selectedValue

                return (
                  <button
                    key={optionValue}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => handleSelect(option)}
                    className={[
                      'flex w-full cursor-pointer items-center justify-between',
                      'gap-3 rounded-xl px-3 py-2.5 text-left text-sm',
                      'transition-all duration-150',
                      selected
                        ? 'bg-primary-soft font-medium text-primary'
                        : [
                            'text-text-muted',
                            'hover:bg-surface hover:text-foreground',
                          ].join(' '),
                    ].join(' ')}
                  >
                    <span className="truncate">{option.label}</span>

                    {selected && (
                      <Check className="h-4 w-4 shrink-0 text-primary" />
                    )}
                  </button>
                )
              })
            )}
          </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
