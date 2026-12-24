// @/modules/debts/statement/components/statement-period-fields.component.tsx

import { CircleAlert } from 'lucide-react'

import { DateInput } from '@/shared/inputs/date-input'
import { FieldLabel } from '@/shared/inputs/field-label.component'

type Props = {
  periodEnd: string
  paymentDate: string
  onPeriodEndChange: (value: string) => void
  onPaymentDateChange: (value: string) => void
  suggestionLoading?: boolean
  duplicatePeriod?: boolean
}

export function StatementPeriodFields({
  periodEnd,
  paymentDate,
  onPeriodEndChange,
  onPaymentDateChange,
  suggestionLoading = false,
  duplicatePeriod = false,
}: Props) {
  const paymentDateInvalid = Boolean(
    periodEnd && paymentDate && paymentDate <= periodEnd,
  )
  return (
    <>
      <DateField
          id="statement-period-end"
          name="periodEnd"
          label="Fin del periodo"
          value={periodEnd}
          onChange={onPeriodEndChange}
          error={duplicatePeriod}
      />
      <DateField
          id="statement-payment-date"
          name="paymentDate"
          label="Fecha límite de pago"
          value={paymentDate}
          onChange={onPaymentDateChange}
          error={paymentDateInvalid}
      />

      {duplicatePeriod && (
        <p role="alert" className="col-span-full text-sm text-trading-negative">Ya existe un estado de cuenta para esta tarjeta en el mes seleccionado.</p>
      )}
      {paymentDateInvalid ? (
        <p role="alert" className="col-span-full flex items-center gap-2 text-sm text-trading-negative">
          <CircleAlert className="size-4 shrink-0" />
          La fecha límite de pago debe ser posterior al fin del periodo.
        </p>
      ) : suggestionLoading ? (
        <p className="col-span-full text-xs text-text-muted">Buscando fechas del siguiente periodo…</p>
      ) : null}
    </>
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
    <div data-statement-date className="min-w-0">
      <FieldLabel htmlFor={id} required>{label}</FieldLabel>
      <DateInput id={id} name={name} value={value} onChange={onChange} error={error} />
    </div>
  )
}
