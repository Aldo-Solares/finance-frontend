// @/modules/dashboard/debts/filters/debt-dashboard-filters.tsx

'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'

import type { Concept } from '@/modules/debts/concept/schemas/concept.schema'
import type { Statement } from '@/modules/debts/statement/schemas/statement.schema'
import type { UserCard } from '@/modules/debts/user-card/schemas/user-card.schema'
import { FilterBar } from '@/shared/filters/filter-bar'
import { FilterField } from '@/shared/filters/filter-field'
import { SelectInput } from '@/shared/inputs/select-input'
import { SearchableSelectInput } from '@/shared/inputs/searchable-select-input'

const monthNames: Record<number, string> = {
  1: 'Enero',
  2: 'Febrero',
  3: 'Marzo',
  4: 'Abril',
  5: 'Mayo',
  6: 'Junio',
  7: 'Julio',
  8: 'Agosto',
  9: 'Septiembre',
  10: 'Octubre',
  11: 'Noviembre',
  12: 'Diciembre',
}

type DebtDashboardFiltersProps = {
  year: number
  month: number
  userCards: UserCard[]
  concepts: Concept[]
  statements: Statement[]
  debtors: { debtorId: number; name: string }[]
}

export function DebtDashboardFilters({
  year,
  month,
  userCards,
  concepts,
  statements,
  debtors,
}: DebtDashboardFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const selectedYear = searchParams.get('year') ?? year.toString()
  const selectedMonth = searchParams.get('month') ?? month.toString()

  const years = [
    ...new Set(statements.map((statement) => statement.year)),
  ].sort((a, b) => b - a)

  const availableMonths = new Set([
    ...new Set(
      statements
        .filter(
          (statement) =>
            selectedYear === '0' || statement.year === Number(selectedYear),
        )
        .map((statement) => statement.month),
    ),
    ...(selectedMonth !== '0' ? [Number(selectedMonth)] : []),
  ])
  const sortedAvailableMonths = [...availableMonths].sort((a, b) => a - b)

  const navigate = (params: URLSearchParams) => {
    const query = params.toString()

    router.push(query ? `${pathname}?${query}` : pathname)
  }

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())

    if (value === '') {
      params.delete(key)
    } else {
      params.set(key, value)
    }

    navigate(params)
  }

  const handleYearChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())

    // If the page is showing its default month, persist it before changing the year.
    // Otherwise the backend may resolve a new default month for that year.
    if (!params.has('month')) {
      params.set('month', selectedMonth)
    }

    if (value === '') {
      params.delete('year')
    } else {
      params.set('year', value)
    }

    navigate(params)
  }

  const handleReset = () => {
    router.push(pathname)
  }

  const hasActiveFilters =
    searchParams.has('year') ||
    searchParams.has('month') ||
    searchParams.has('userCardId') ||
    searchParams.has('categoryId') ||
    searchParams.has('debtorId')

  const yearOptions = [
    {
      value: '0',
      label: 'Todos',
    },
    ...years.map((availableYear) => ({
      value: availableYear,
      label: String(availableYear),
    })),
  ]

  const monthOptions = [
    {
      value: '0',
      label: 'Todos',
    },
    ...sortedAvailableMonths.map((availableMonth) => ({
      value: availableMonth,
      label: monthNames[availableMonth] ?? String(availableMonth),
    })),
  ]

  const userCardOptions = [
    {
      value: '',
      label: 'Todas',
    },
    ...userCards.filter((userCard) => userCard.visible).map((userCard) => ({
      value: userCard.userCardId,
      label: `${userCard.bank} — ${userCard.cardName}${userCard.cardType === 'EXTENSION' ? ` · Extensión${userCard.titularName ? ` de ${userCard.titularName}` : ''}` : ''}`,
    })),
  ]

  const conceptOptions = [
    {
      value: '',
      label: 'Todos',
    },
    ...concepts.map((concept) => ({
      value: concept.categoryId,
      label: concept.name,
    })),
  ]

  const debtorOptions = [
    {
      value: '',
      label: 'Todos',
    },
    ...debtors.map((debtor) => ({
      value: debtor.debtorId,
      label: debtor.name,
    })),
  ]

  return (
    <div className="relative z-20 overflow-visible [&>section]:rounded-3xl [&>section]:shadow-sm [&>section]:shadow-black/[0.025]">
      <FilterBar
        title="Filtra tus gastos"
        description="Ajusta el periodo y los movimientos que quieres consultar."
        hasActiveFilters={hasActiveFilters}
        onReset={handleReset}
        primaryFiltersClassName="grid gap-3 px-4 py-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-3 xl:grid-cols-5"
        primaryFilters={
          <>
            <FilterField label="Año" htmlFor="dashboard-year">
              <SelectInput
                id="dashboard-year"
                name="dashboard-year"
                options={yearOptions}
                value={selectedYear}
                onChange={handleYearChange}
              />
            </FilterField>

            <FilterField label="Mes" htmlFor="dashboard-month">
              <SearchableSelectInput
                id="dashboard-month"
                name="dashboard-month"
                options={monthOptions}
                value={selectedMonth}
                onChange={(value) => updateFilter('month', value)}
              />
            </FilterField>
            <FilterField label="Tarjeta" htmlFor="dashboard-user-card">
              <SelectInput
                id="dashboard-user-card"
                name="dashboard-user-card"
                options={userCardOptions}
                value={searchParams.get('userCardId') ?? ''}
                onChange={(value) => updateFilter('userCardId', value)}
              />
            </FilterField>

            <FilterField label="Categoría" htmlFor="dashboard-concept">
              <SearchableSelectInput
                id="dashboard-concept"
                name="dashboard-concept"
                options={conceptOptions}
                value={searchParams.get('categoryId') ?? ''}
                onChange={(value) => updateFilter('categoryId', value)}
              />
            </FilterField>

            <FilterField label="Deudor" htmlFor="dashboard-debtor">
              <SelectInput
                id="dashboard-debtor"
                name="dashboard-debtor"
                options={debtorOptions}
                value={searchParams.get('debtorId') ?? ''}
                onChange={(value) => updateFilter('debtorId', value)}
              />
            </FilterField>
          </>
        }
      />
    </div>
  )
}
