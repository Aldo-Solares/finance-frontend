import type { LucideIcon } from 'lucide-react'
import { PrivateAmount } from '@/modules/user/components/private-amount.component'

export type Metric = {
  label: string
  icon: LucideIcon
  value: string | number | null
  description?: string
  isAmount?: boolean
  sign?: number
}

type MetricGroupProps = {
  label: string
  items: Metric[]
  compact?: boolean
}

const columns = [
  '',
  'grid-cols-1',
  'grid-cols-2',
  'grid-cols-1 sm:grid-cols-3',
  'grid-cols-2 xl:grid-cols-4',
]

function metricTone(sign: number) {
  if (sign > 0) {
    return 'bg-[color-mix(in_srgb,var(--trading-positive-soft)_60%,var(--background))] text-[color-mix(in_srgb,var(--trading-positive)_70%,var(--foreground))]'
  }
  if (sign < 0) {
    return 'bg-[color-mix(in_srgb,var(--trading-negative-soft)_60%,var(--background))] text-[color-mix(in_srgb,var(--trading-negative)_70%,var(--foreground))]'
  }
  return 'bg-background text-foreground'
}

export function MetricGroup({ label, items, compact = false }: MetricGroupProps) {
  if (!items.length) return null

  const frame = compact
    ? 'rounded-xl border-white/10 bg-white/10'
    : 'rounded-2xl border-border bg-border'
  const compactRow = compact && items.length === 3

  return (
    <section
      aria-label={label}
      className={`grid min-w-0 gap-px overflow-hidden border ${frame} ${compactRow ? 'grid-cols-3' : columns[items.length] ?? 'sm:grid-cols-2'}`}
    >
      {items.map(({ label, icon: Icon, value, description, isAmount, sign = 0 }) => (
        <article
          key={label}
          className={`flex min-w-0 flex-col ${compact
            ? 'gap-1 bg-[#292629] py-2 text-white ' + (compactRow ? 'px-2 sm:px-4' : 'px-4')
            : 'gap-2 p-3 sm:p-5 ' + metricTone(sign)}`}
        >
          <div className={`flex items-center gap-2 text-xs font-medium ${compactRow ? 'justify-center' : ''}`}>
            <Icon aria-hidden="true" className={'size-4 shrink-0 ' + (compactRow ? 'hidden sm:block ' : '') + (sign ? '' : 'text-primary')} />
            {label}
          </div>
          <p className={'wrap-anywhere font-semibold tracking-tight tabular-nums ' +
            (compact ? 'text-center text-sm' : 'text-base sm:text-xl 2xl:text-2xl')}>
            {value === null ? '—' : isAmount ? <PrivateAmount>{value}</PrivateAmount> : value}
          </p>
          {description && <p className="mt-auto text-xs text-text-muted">{description}</p>}
        </article>
      ))}
    </section>
  )
}
