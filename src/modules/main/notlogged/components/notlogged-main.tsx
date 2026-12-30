import Link from 'next/link'
import { AppBrand } from '@/shared/layout/app-brand'
import { AppFooter } from '@/shared/layout/app-footer'
import { NotLoggedHero } from './notlogged-hero'
import { NotLoggedProductTour } from './notlogged-product-tour.component'

export function NotLoggedMain() {
  return (
    <>
      <header className="bg-[#111111] text-white">
        <nav aria-label="Inicio" className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-5 sm:h-20 sm:px-8">
          <AppBrand href="/" />
          <div className="flex items-center gap-6 text-sm font-medium">
            <a href="#funciones" className="hidden text-white/70 hover:text-white sm:inline">Cómo funciona</a>
            <Link href="/auth/login" className="rounded-xl border border-white/20 px-4 py-2.5 hover:bg-white/10">
              Iniciar sesión
            </Link>
          </div>
        </nav>
      </header>
      <main>
        <NotLoggedHero />
        <NotLoggedProductTour />
      </main>
      <AppFooter home="/" />
    </>
  )
}
