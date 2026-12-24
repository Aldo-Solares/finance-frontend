// @/shared/inputs/date-input.tsx

'use client'

import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pencil,
} from 'lucide-react'
import { createPortal } from 'react-dom'
import { useEffect, useId, useMemo, useRef, useState } from 'react'

import { useDropdownPosition } from '@/shared/inputs/use-dropdown-position'

type DateInputProps = {
  id?: string
  name?: string
  value?: string
  onChange?: (value: string) => void
  disabled?: boolean
  error?: boolean
  placeholder?: string
  className?: string
}

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
] as const

const WEEK_DAYS = ['DO', 'LU', 'MA', 'MI', 'JU', 'VI', 'SA'] as const
const CALENDAR_HEIGHT = 356
const CALENDAR_WIDTH = 320

export function DateInput({
  id,
  name,
  value = '',
  onChange,
  disabled = false,
  error = false,
  placeholder = 'Selecciona una fecha',
  className,
}: DateInputProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const calendarRef = useRef<HTMLDivElement>(null)
  const generatedId = useId()
  const [open, setOpen] = useState(false)
  const [draftValue, setDraftValue] = useState('')

  const selected = parseDate(value)
  const draft = parseDate(draftValue)
  const todayValue = getMexicoCityDateInputValue()
  const today = parseDate(todayValue)!

  const [visibleMonth, setVisibleMonth] = useState(() => {
    const initial = selected ?? today
    return new Date(initial.year, initial.month - 1, 1)
  })

  const position = useDropdownPosition(open, triggerRef, CALENDAR_HEIGHT)
  const viewportWidth =
    typeof document === 'undefined'
      ? 0
      : document.documentElement.clientWidth || window.innerWidth
  const calendarWidth = position
    ? Math.min(CALENDAR_WIDTH, Math.max(0, viewportWidth - 16))
    : undefined
  const calendarLeft =
    position && calendarWidth !== undefined && viewportWidth > 0
      ? Math.min(Math.max(8, position.left), viewportWidth - calendarWidth - 8)
      : position?.left

  const firstYear = Math.min(1900, visibleMonth.getFullYear())
  const lastYear = Math.max(2100, visibleMonth.getFullYear())
  const calendarYears = useMemo(
    () => Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index),
    [firstYear, lastYear],
  )
  const calendarDays = useMemo(
    () => getCalendarDays(visibleMonth.getFullYear(), visibleMonth.getMonth()),
    [visibleMonth],
  )

  useEffect(() => {
    if (!open) return

    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node
      if (containerRef.current?.contains(target) || calendarRef.current?.contains(target)) return
      setOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const openCalendar = () => {
    if (disabled) return
    setDraftValue(parseDate(value) ? value : '')
    const date = parseDate(value) ?? today
    setVisibleMonth(new Date(date.year, date.month - 1, 1))
    setOpen(true)
  }

  const confirmDate = () => {
    if (!draft) return
    onChange?.(draftValue)
    setOpen(false)
  }

  const selectDraftDate = (date: CalendarDate) => {
    setDraftValue(formatInputDate(date.year, date.month, date.day))
    if (date.month !== visibleMonth.getMonth() + 1 || date.year !== visibleMonth.getFullYear()) {
      setVisibleMonth(new Date(date.year, date.month - 1, 1))
    }
  }

  const goToToday = () => {
    setDraftValue(todayValue)
    setVisibleMonth(new Date(today.year, today.month - 1, 1))
  }

  const moveMonth = (amount: number) => {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1))
  }

  const displayValue = selected ? formatReadableDate(selected) : ''
  const calendarId = `${id ?? generatedId}-calendar`

  const toggleCalendar = () => {
    if (open) {
      setOpen(false)
      return
    }
    openCalendar()
  }

  return (
    <div ref={containerRef} className={['relative w-full', className ?? ''].join(' ')}>
      {name && <input type="hidden" name={name} value={value} />}

      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-label={`Seleccionar fecha${displayValue ? `: ${displayValue}` : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? calendarId : undefined}
        onClick={toggleCalendar}
        className={[
          'group flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-surface px-4 text-left text-sm',
          'transition duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/[0.09]',
          error
            ? 'border-trading-negative/60 bg-trading-negative-soft/30'
            : 'border-border hover:border-primary/30 focus-visible:border-primary',
          disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        ].join(' ')}
      >
        <span className={['min-w-0 flex-1 truncate text-sm', displayValue ? 'font-medium text-foreground' : 'text-text-muted'].join(' ')}>
          {displayValue || placeholder}
        </span>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
          <Pencil className="size-4" strokeWidth={1.9} />
        </span>
      </button>

      {open && position && typeof document !== 'undefined' && createPortal(
        <div
          ref={calendarRef}
          id={calendarId}
          role="dialog"
          aria-label="Seleccionar fecha"
          style={{
            position: 'fixed',
            left: calendarLeft,
            top: position.top,
            bottom: position.bottom,
            width: calendarWidth,
            maxHeight: position.maxHeight,
            zIndex: 1000,
          }}
          className="select-scrollbar overflow-y-auto rounded-2xl border border-border bg-background p-3.5 text-foreground shadow-xl shadow-foreground/10"
        >
          <div className="mb-3 flex items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={() => moveMonth(-1)}
              aria-label="Mes anterior"
              className="flex size-7 shrink-0 items-center justify-center rounded-lg text-text-muted transition hover:bg-surface hover:text-foreground"
            >
              <ChevronLeft className="size-4" />
            </button>

            <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
              <CalendarSelect
                label="Mes"
                value={visibleMonth.getMonth()}
                options={MONTH_NAMES.map((label, value) => ({ label, value }))}
                onChange={(month) => setVisibleMonth((current) => new Date(current.getFullYear(), month, 1))}
                className="min-w-0 flex-1"
              />
              <CalendarSelect
                label="Año"
                value={visibleMonth.getFullYear()}
                options={calendarYears.map((year) => ({ label: String(year), value: year }))}
                onChange={(year) => setVisibleMonth((current) => new Date(year, current.getMonth(), 1))}
                className="w-[6rem] min-w-[6rem] shrink-0"
                menuClassName="max-h-48"
              />
            </div>

            <button
              type="button"
              onClick={() => moveMonth(1)}
              aria-label="Mes siguiente"
              className="flex size-7 shrink-0 items-center justify-center rounded-lg text-text-muted transition hover:bg-surface hover:text-foreground"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <div className="mb-2 grid grid-cols-7">
            {WEEK_DAYS.map((day) => (
              <span key={day} className="py-1 text-center text-[9px] font-semibold tracking-wide text-text-muted">
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-0.5">
            {calendarDays.map((date) => {
              const dateValue = formatInputDate(date.year, date.month, date.day)
              const selectedDate = dateValue === draftValue
              const isToday = dateValue === todayValue

              return (
                <button
                  key={dateValue}
                  type="button"
                  aria-pressed={selectedDate}
                  onClick={() => selectDraftDate(date)}
                  className={[
                    'relative mx-auto flex size-8 items-center justify-center rounded-full text-xs transition',
                    selectedDate
                      ? 'bg-primary font-semibold text-primary-foreground shadow-sm'
                      : date.isCurrentMonth
                        ? 'text-foreground hover:bg-primary-soft/70 hover:text-primary'
                        : 'text-text-muted/45 hover:bg-surface hover:text-text-muted',
                    isToday && !selectedDate ? 'font-semibold ring-1 ring-primary/35' : '',
                  ].join(' ')}
                >
                  {date.day}
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
            <div className="flex items-center gap-1">
              <button type="button" onClick={goToToday} className="rounded-lg px-2 py-2 text-xs font-medium text-text-muted transition hover:bg-primary-soft hover:text-primary">
                Hoy
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-xs font-medium text-text-muted transition hover:bg-surface hover:text-foreground">
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDate}
                disabled={!draft}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Check className="size-3.5" />
                Confirmar
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}

function CalendarSelect<T extends string | number>({
  label,
  value,
  options,
  onChange,
  className,
  menuClassName,
}: {
  label: string
  value: T
  options: Array<{ label: string; value: T }>
  onChange: (value: T) => void
  className?: string
  menuClassName?: string
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const selectedOptionRef = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const [open, setOpen] = useState(false)
  const selectedOption = options.find((option) => option.value === value)

  useEffect(() => {
    if (!open) return
    selectedOptionRef.current?.scrollIntoView({ block: 'nearest' })
    const handleOutside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  return (
    <div ref={rootRef} className={['relative', className ?? ''].join(' ')}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen((current) => !current)}
        className="flex h-9 w-full items-center justify-between gap-1.5 rounded-lg border border-transparent bg-surface px-2.5 text-left text-xs font-semibold text-foreground transition hover:border-primary/25 hover:bg-primary-soft/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
      >
        <span className="truncate">{selectedOption?.label ?? label}</span>
        <ChevronDown className={['size-3.5 shrink-0 text-text-muted transition-transform', open ? 'rotate-180' : ''].join(' ')} />
      </button>
      {open && (
        <div
          id={listId}
          role="listbox"
          aria-label={label}
          className={[
            'select-scrollbar absolute left-0 top-[calc(100%+0.35rem)] z-20 w-full overflow-y-auto rounded-xl border border-border bg-background p-1.5 shadow-lg shadow-foreground/10',
            menuClassName ?? 'max-h-56',
          ].join(' ')}
        >
          {options.map((option) => {
            const isSelected = option.value === value
            return (
              <button
                key={option.value}
                ref={isSelected ? selectedOptionRef : undefined}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                }}
                className={[
                  'flex min-h-8 w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition',
                  isSelected
                    ? 'bg-primary-soft font-semibold text-primary'
                    : 'text-foreground hover:bg-surface',
                ].join(' ')}
              >
                <span>{option.label}</span>
                {isSelected && <Check className="size-3.5 shrink-0" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

type ParsedDate = { year: number; month: number; day: number }
type CalendarDate = ParsedDate & { isCurrentMonth: boolean }

function parseDate(value: string): ParsedDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1 || day > getDaysInMonth(year, month)) return null

  return { year, month, day }
}

function formatInputDate(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function formatReadableDate(date: ParsedDate) {
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(date.year, date.month - 1, date.day)))
}

function getCalendarDays(year: number, monthIndex: number): CalendarDate[] {
  const firstDay = new Date(year, monthIndex, 1)
  const gridStart = new Date(year, monthIndex, 1 - firstDay.getDay())
  const dayCount = getDaysInMonth(year, monthIndex + 1)
  const totalDays = Math.ceil((firstDay.getDay() + dayCount) / 7) * 7

  return Array.from({ length: totalDays }, (_, index) => {
    const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index)
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      isCurrentMonth: date.getMonth() === monthIndex && date.getFullYear() === year,
    }
  })
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate()
}

export function getMexicoCityDateInputValue() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Mexico_City',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const dateParts = Object.fromEntries(parts.map(({ type, value }) => [type, value]))

  return formatInputDate(Number(dateParts.year), Number(dateParts.month), Number(dateParts.day))
}
