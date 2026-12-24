// @/modules/debts/statement-entry/components/statement-entry-debtor-field.component.tsx

'use client'

import { UserRoundPlus } from 'lucide-react'
import { useCallback, useState } from 'react'

import type { Debtor } from '@/modules/debts/debtor/schemas/debtor.schema'
import { DebtorFormModalComponent } from '@/modules/debts/debtor/components/debtor-form-modal.component'
import { SearchableSelectInput } from '@/shared/inputs/searchable-select-input'

type Props = {
  debtors: Debtor[]
  debtorId: string
  onChange: (value: string) => void
  includeInactiveDebtorId?: number
  disabled?: boolean
  id?: string
}

export function StatementEntryDebtorField({
  debtors,
  debtorId,
  onChange,
  includeInactiveDebtorId,
  disabled = false,
  id = 'debtorId',
}: Props) {
  const [catalog, setCatalog] = useState(debtors)
  const [createOpen, setCreateOpen] = useState(false)
  const handleCreated = useCallback(
    (debtor: Debtor) => {
      setCatalog((current) => [...current, debtor])
      onChange(String(debtor.debtorId))
    },
    [onChange],
  )
  const options = catalog
    .filter((debtor) => debtor.active || debtor.debtorId === includeInactiveDebtorId)
    .map((debtor) => ({ value: debtor.debtorId, label: debtor.name }))

  return (
    <>
      <div>
        {disabled && <input type="hidden" name={id} value={debtorId} />}
        <div className="mb-2 flex h-5 items-center justify-between gap-2">
          <label htmlFor={id} className="text-sm font-semibold leading-5 text-foreground">
            Deudor <span className="text-trading-negative" aria-hidden="true">*</span>
          </label>
          {!disabled && <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-5 items-center gap-1 rounded-md px-1 text-xs font-medium leading-5 text-primary transition hover:bg-primary-soft/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <UserRoundPlus className="size-3.5" aria-hidden="true" />
            Añadir
          </button>}
        </div>
        <SearchableSelectInput
          id={id}
          name={id}
          value={debtorId}
          onChange={onChange}
          options={options}
          placeholder="Seleccionar deudor..."
          searchPlaceholder="Buscar deudor..."
          emptyMessage="No hay deudores disponibles. Usa Añadir para crear uno."
          required
          disabled={disabled}
        />
      </div>

      {createOpen && (
        <DebtorFormModalComponent
          debtor={null}
          onCreated={handleCreated}
          onClose={() => setCreateOpen(false)}
        />
      )}
    </>
  )
}
