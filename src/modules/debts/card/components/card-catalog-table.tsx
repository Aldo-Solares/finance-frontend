// @/modules/debts/card/components/card-catalog-table.tsx
'use client'

import { CreditCard } from 'lucide-react'

import type { Card } from '@/modules/debts/card/schemas/card.schema'
import { AdminCatalogGrid } from '@/shared/admin/admin-catalog-grid'
import { AdminCatalogItem } from '@/shared/admin/admin-catalog-item'

type CardCatalogTableProps = {
  cards: Card[]
  onEdit: (card: Card) => void
  onDelete: (card: Card) => void
}

export function CardCatalogTable({
  cards,
  onEdit,
  onDelete,
}: CardCatalogTableProps) {
  return (
    <AdminCatalogGrid variant="cards">
      {cards.map((card) => (
        <AdminCatalogItem
          key={card.cardId}
          layout="card"
          icon={CreditCard}
          image={card.imagePath ? { src: card.imagePath, alt: card.cardName } : undefined}
          title={card.cardName}
          subtitle={card.bank}
          details={
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className={card.available
                ? "rounded-lg bg-trading-positive-soft px-2 py-1 font-medium text-trading-positive"
                : "rounded-lg bg-surface px-2 py-1 font-medium text-text-muted"}>
                {card.available ? "Disponible" : "No disponible"}
              </span>
              {card.defaultMerchant && <span className="wrap-anywhere text-text-muted">Comercio · {card.defaultMerchant}</span>}
            </div>
          }
          editLabel={`Editar ${card.cardName}`}
          deleteLabel={`Eliminar ${card.cardName}`}
          onEdit={() => onEdit(card)}
          onDelete={() => onDelete(card)}
        />
      ))}
    </AdminCatalogGrid>
  )
}
