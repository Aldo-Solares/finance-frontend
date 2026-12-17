// @/modules/debts/debtor/components/debtor-grid.component.tsx

'use client'

import { UserRound } from 'lucide-react'

import { setDebtorActiveAction } from '@/modules/debts/debtor/actions/debtor.actions'
import type { Debtor } from '@/modules/debts/debtor/schemas/debtor.schema'
import { AdminCatalogGrid } from '@/shared/admin/admin-catalog-grid'
import { AdminCatalogItem } from '@/shared/admin/admin-catalog-item'

type DebtorGridComponentProps = {
  debtors: Debtor[]
  onEdit: (debtor: Debtor) => void
  onDeletePermanently: (debtor: Debtor) => void
}

export function DebtorGridComponent({
  debtors,
  onEdit,
  onDeletePermanently,
}: DebtorGridComponentProps) {
  return (
    <AdminCatalogGrid>
      {debtors.map((debtor) => (
        <AdminCatalogItem
          key={debtor.debtorId}
          icon={UserRound}
          iconClassName={debtor.active ? 'text-primary' : 'text-text-muted'}
          title={debtor.name}
          subtitle={debtor.active ? 'Disponible' : 'Oculto'}
          editLabel={`Editar ${debtor.name}`}
          onEdit={() => onEdit(debtor)}
          onVisibilityToggle={() => setDebtorActiveAction(debtor.debtorId, !debtor.active)}
          isVisible={debtor.active}
          hideNotes
          deleteLabel={`Eliminar ${debtor.name} y sus movimientos`}
          onDelete={() => onDeletePermanently(debtor)}
        />
      ))}
    </AdminCatalogGrid>
  )
}
