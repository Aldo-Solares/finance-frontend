import { ChartNoAxesCombined, ImageIcon, ListTree, WalletCards } from 'lucide-react'

export function getAdminLinks(showInstruments: boolean) {
  return [
    { href: '/admin/card', label: 'Catálogo de tarjetas', tab: 'Tarjetas', icon: WalletCards },
    { href: '/admin/concept', label: 'Categorías', tab: 'Categorías', icon: ListTree },
    ...(showInstruments
      ? [{ href: '/admin/instrument', label: 'Instrumentos', tab: 'Instrumentos', icon: ChartNoAxesCombined }]
      : []),
    { href: '/admin/profile-image', label: 'Imágenes de perfil', tab: 'Imágenes', icon: ImageIcon },
  ]
}
