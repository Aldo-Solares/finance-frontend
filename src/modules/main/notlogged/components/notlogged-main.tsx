// @/modules/main/notlogged/components/notlogged-main.tsx

import { NotLoggedHero } from './notlogged-hero'
import { NotLoggedProductTour } from './notlogged-product-tour.component'

export function NotLoggedMain() {
  return (
    <main>
      <NotLoggedHero />
      <NotLoggedProductTour />
    </main>
  )
}
