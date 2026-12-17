// @/modules/debts/statement/components/statement-period-fields.component.tsx

import { CircleAlert, Info } from 'lucide-react'

import { DateInput } from '@/shared/inputs/date-input'

type Props = {
  periodEnd: string
  paymentDate: string
  onPeriodEndChange: (value: string) => void
  onPaymentDateChange: (value: string) => void
  suggestionLoading?: boolean
}

export function StatementPeriodFields({
  periodEnd,
  paymentDate,
  onPeriodEndChange,
  onPaymentDateChange,
  suggestionLoading = false,
}: Props) {
  const paymentDateInvalid = Boolean(
    periodEnd && paymentDate && paymentDate <= periodEnd,
  )
  return (
    <section className="space-y-5 rounded-2xl border border-border bg-surface/35 p-5 sm:p-6">
      <header>
        <h3 className="text-base font-semibold text-foreground">Periodo y pago</h3>
        <p className="mt-1 text-sm leading-5 text-text-muted">
          Indica cuándo termina el periodo y cuándo vence el pago.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <DateField
          id="statement-period-end"
          name="periodEnd"
          label="Fin del periodo"
          value={periodEnd}
          onChange={onPeriodEndChange}
        />
        <DateField
          id="statement-payment-date"
          name="paymentDate"
          label="Fecha límite de pago"
          value={paymentDate}
          onChange={onPaymentDateChange}
          error={paymentDateInvalid}
        />
      </div>

      {paymentDateInvalid ? (
        <p role="alert" className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3 text-sm text-amber-700">
          <CircleAlert className="size-4 shrink-0" />
          La fecha límite de pago debe ser posterior al fin del periodo.
        </p>
      ) : !suggestionLoading && periodEnd && paymentDate ? (
        <p className="flex items-start gap-2 text-sm leading-5 text-text-muted">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          El inicio del periodo se calcula automáticamente al guardar.
        </p>
      ) : suggestionLoading ? (
        <p className="text-xs text-text-muted">Buscando fechas del siguiente periodo…</p>
      ) : null}
    </section>
  )
}

type DateFieldProps = {
  id: string
  name: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: boolean
}

function DateField({ id, name, label, value, onChange, error }: DateFieldProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-foreground">
        {label}
      </label>
      <DateInput id={id} name={name} value={value} onChange={onChange} error={error} />
    </div>
  )
}
