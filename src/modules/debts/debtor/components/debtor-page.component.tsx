// @/modules/debts/debtor/components/debtor-page.component.tsx

'use client'

import { Archive, UsersRound } from 'lucide-react'
import { useState } from 'react'

import {
  deleteDebtorAction,
  setDebtorActiveAction,
} from '@/modules/debts/debtor/actions/debtor.actions'
import type { Debtor } from '@/modules/debts/debtor/schemas/debtor.schema'
import { AdminCatalogPage } from '@/shared/admin/admin-catalog-page'
import { DeleteModal } from '@/shared/modals/delete-modal'

import { DebtorFormModalComponent } from './debtor-form-modal.component'
import { DebtorGridComponent } from './debtor-grid.component'

type DebtorPageComponentProps = {
  debtors: Debtor[]
}

export function DebtorPageComponent({ debtors }: DebtorPageComponentProps) {
  const [deletingDebtor, setDeletingDebtor] = useState<Debtor | null>(null)
  const activeCount = debtors.filter((debtor) => debtor.active).length
  const archivedCount = debtors.length - activeCount

  return (
    <>
      <AdminCatalogPage
        title="Deudores"
        description="Administra las personas que puedes asignar a los movimientos de tus estados de cuenta."
        createLabel="Nuevo deudor"
        items={debtors}
        metrics={[
          { icon: UsersRound, label: 'Disponibles', value: activeCount },
          { icon: Archive, label: 'Ocultos', value: archivedCount },
        ]}
        emptyIcon={UsersRound}
        emptyTitle="Aún no hay deudores"
        emptyDescription="Agrega personas para asignarlas después a tus movimientos."
        deleteTitle="Ocultar deudor"
        deleteConfirmLabel="Ocultar"
        deletePendingLabel="Ocultando..."
        getDeleteDescription={(debtor) =>
          `"${debtor.name}" dejará de aparecer en los movimientos nuevos. Sus movimientos e historial se conservarán.`
        }
        onDelete={async (debtor) => {
          await setDebtorActiveAction(debtor.debtorId, false)
        }}
        renderItems={({ onEdit }) => (
          <DebtorGridComponent
            debtors={debtors}
            onEdit={onEdit}
            onDeletePermanently={setDeletingDebtor}
          />
        )}
        renderCreateDialog={(onClose) => (
          <DebtorFormModalComponent debtor={null} onClose={onClose} />
        )}
        renderEditDialog={(debtor, onClose) => (
          <DebtorFormModalComponent
            key={debtor.debtorId}
            debtor={debtor}
            onClose={onClose}
          />
        )}
      />
      {deletingDebtor && (
        <DeleteModal
          title={`Eliminar a ${deletingDebtor.name} y sus movimientos`}
          description="Se eliminarán todos sus movimientos de estados de cuenta y los datos MSI que queden sin uso. Esta acción es permanente y no se puede deshacer."
          confirmLabel="Eliminar definitivamente"
          pendingLabel="Eliminando..."
          onClose={() => setDeletingDebtor(null)}
          onConfirm={() => deleteDebtorAction(deletingDebtor.debtorId)}
        />
      )}
    </>
  )
}
