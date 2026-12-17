// @/modules/debts/user-card/components/user-card-add-modal.tsx

'use client'

import { CreditCard, Plus, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { type FormEvent, useState } from 'react'

import { createUserCardAction } from '@/modules/debts/user-card/actions/user-card.action'
import type { Card } from '@/modules/debts/card/schemas/card.schema'
import { CardArtwork } from '@/modules/debts/card/components/card-artwork'
import { TextInput } from '@/shared/inputs/text-input'

type UserCardAddModalProps = {
  cards: Card[]
  primaryCardIds: number[]
  onClose: () => void
}

export function UserCardAddModal({
  cards,
  primaryCardIds,
  onClose,
}: UserCardAddModalProps) {
  const router = useRouter()
  const existingPrimaryIds = new Set(primaryCardIds)

  const [cardId, setCardId] = useState(cards[0]?.cardId ?? 0)
  const [cardType, setCardType] = useState<'PRIMARY' | 'EXTENSION'>(
    cards[0] && existingPrimaryIds.has(cards[0].cardId)
      ? 'EXTENSION'
      : 'PRIMARY',
  )
  const [titularName, setTitularName] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setPending(true)
    setError(null)

    try {
      const result = await createUserCardAction({
        cardId,
        cardType,
        titularName:
          cardType === 'EXTENSION' ? titularName.trim() || null : null,
      })

      if (!result.success) {
        setError(result.message ?? 'No fue posible agregar la tarjeta.')
        return
      }

      onClose()
      router.refresh()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No fue posible agregar la tarjeta.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        onClick={onClose}
        disabled={pending}
        aria-label="Cerrar"
        className="absolute inset-0 cursor-default bg-black/50 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[1.75rem] border border-border bg-background shadow-2xl">
        {/* HEADER */}

        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div className="flex min-w-0 gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <CreditCard className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">
                Tarjetas
              </p>

              <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                Agregar tarjeta
              </h2>

              <p className="mt-1 text-sm leading-5 text-text-muted">
                Registra una tarjeta principal o una extensión que administras.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            aria-label="Cerrar"
            className={[
              'flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl',
              'text-text-muted transition-colors',
              'hover:bg-surface hover:text-foreground',
              'disabled:cursor-not-allowed disabled:opacity-50',
            ].join(' ')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* FORM */}

        <form noValidate onSubmit={handleSubmit}>
          <div className="space-y-4 p-5 sm:p-6">
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Elige una tarjeta
                  </h3>
                  <p className="mt-1 text-xs text-text-muted">
                    Selecciona la tarjeta que quieres agregar a tu cartera.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-text-muted">
                  {cards.length} disponibles
                </span>
              </div>

              {cards.length > 0 ? (
                <div
                  role="radiogroup"
                  aria-label="Tarjeta del catálogo"
                  className="grid max-h-[min(54vh,28rem)] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2"
                >
                  {cards.map((card) => {
                    const selected = cardId === card.cardId

                    return (
                      <button
                        key={card.cardId}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setCardId(card.cardId)
                          setCardType(
                            existingPrimaryIds.has(card.cardId)
                              ? 'EXTENSION'
                              : 'PRIMARY',
                          )
                        }}
                        disabled={pending}
                        className={`group flex min-w-0 items-center gap-3 rounded-2xl border p-3 text-left transition hover:bg-surface/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60 ${selected ? 'border-primary bg-primary-soft/40' : 'border-border'}`}
                      >
                        <CardArtwork
                          bank={card.bank}
                          cardName={card.cardName}
                          imagePath={card.imagePath}
                          className="!w-[4.75rem] shrink-0 rounded-md shadow-none"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-foreground">
                            {card.cardName}
                          </span>
                          <span className="mt-1 block truncate text-[10px] font-medium uppercase tracking-[0.12em] text-text-muted">
                            {card.bank}
                          </span>
                        </span>
                        <span
                          className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${selected ? 'border-primary' : 'border-border'}`}
                          aria-hidden="true"
                        >
                          {selected && (
                            <span className="size-2.5 rounded-full bg-primary" />
                          )}
                        </span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-border bg-surface/40 px-5 py-8 text-center">
                  <CreditCard className="mx-auto size-6 text-text-muted" />
                  <p className="mt-2 text-sm font-medium text-foreground">
                    No hay tarjetas disponibles
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    No hay productos activos en el catálogo para agregar.
                  </p>
                </div>
              )}
            </div>

            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-semibold text-foreground">
                Tipo de tarjeta
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['PRIMARY', 'Principal', 'La línea está a tu nombre.'],
                    [
                      'EXTENSION',
                      'Extensión',
                      'La línea titular pertenece a otra persona.',
                    ],
                  ] as const
                ).map(([value, label, description]) => {
                  const selected = cardType === value
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setCardType(value)}
                      disabled={
                        pending ||
                        (value === 'PRIMARY' && existingPrimaryIds.has(cardId))
                      }
                      className={`rounded-xl border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${selected ? 'border-primary bg-primary-soft/50' : 'border-border bg-background hover:bg-surface'}`}
                    >
                      <span className="block text-sm font-semibold text-foreground">
                        {label}
                      </span>
                      <span className="mt-1 block text-xs leading-4 text-text-muted">
                        {description}
                      </span>
                    </button>
                  )
                })}
              </div>
              {existingPrimaryIds.has(cardId) && (
                <p className="mt-2 text-xs text-text-muted">
                  Ya tienes la principal de este producto
                </p>
              )}
            </fieldset>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-primary/20 bg-primary-soft px-4 py-3 text-sm text-primary"
              >
                {error}
              </div>
            )}
          </div>

          {/* FOOTER */}

          <div className="flex flex-col-reverse gap-2 border-t border-border bg-surface/60 px-6 py-4 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={pending}
              className={[
                'h-11 cursor-pointer rounded-xl px-4',
                'text-sm font-medium text-text-muted',
                'transition-colors',
                'hover:bg-surface hover:text-foreground',
                'disabled:cursor-not-allowed disabled:opacity-50',
              ].join(' ')}
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={pending || cards.length === 0}
              className={[
                'inline-flex h-11 min-w-36 cursor-pointer items-center',
                'justify-center gap-2 rounded-xl bg-foreground px-5',
                'text-sm font-semibold text-background',
                'transition-all duration-200',
                'hover:-translate-y-0.5 hover:opacity-90',
                'disabled:cursor-not-allowed disabled:opacity-50',
              ].join(' ')}
            >
              <Plus className="h-4 w-4" />

              {pending ? 'Agregando...' : 'Agregar tarjeta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
