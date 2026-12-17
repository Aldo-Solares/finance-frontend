// @/modules/main/notlogged/components/NotLoggedHeroInfo.tsx

import Link from 'next/link'

import { ArrowRight, ChartNoAxesCombined, Eye, Layers3, LogIn } from 'lucide-react'

export function NotLoggedHeroInfo() {
  return (
    <div className="relative z-10 max-w-2xl">
      <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-2 text-xs font-medium text-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
        Deudas y trading, en un solo lugar
      </div>

      <h1 className="text-[clamp(3.5rem,6vw,6.5rem)] font-semibold leading-[0.9] tracking-[-0.065em] text-foreground">
        Tus finanzas,
        <span className="mt-3 block">con más claridad.</span>
      </h1>

      <p className="mt-8 max-w-xl text-base leading-7 text-text-muted sm:text-lg sm:leading-8">
        Organiza tarjetas y estados de cuenta, entiende tus gastos y lleva el
        seguimiento de tus inversiones en México y Estados Unidos.
      </p>

      <div className="mt-9 flex flex-wrap items-center gap-3">
        <Link
          href="/auth/register"
          className="group inline-flex h-12 items-center gap-2 rounded-xl bg-foreground px-7 text-sm font-medium text-background shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
        >
          Comenzar ahora
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
        <Link
          href="/auth/login"
          className="group inline-flex h-12 items-center gap-2 rounded-xl border border-border bg-background/70 px-7 text-sm font-medium text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-surface"
        >
          <LogIn className="h-4 w-4 text-primary" />
          Ya tengo cuenta
        </Link>
      </div>

      <div className="mt-12 grid grid-cols-3 border-t border-border pt-7">
        <div className="pr-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-surface">
            <Layers3 className="h-5 w-5 text-foreground" />
          </div>

          <p className="text-sm font-medium text-foreground">
            Deudas organizadas
          </p>

          <p className="mt-1.5 text-xs leading-5 text-text-muted">
            Tarjetas, periodos, movimientos y MSI.
          </p>
        </div>

        <div className="border-l border-border px-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-surface">
            <Eye className="h-5 w-5 text-foreground" />
          </div>

          <p className="text-sm font-medium text-foreground">
            Tu historial intacto
          </p>

          <p className="mt-1.5 text-xs leading-5 text-text-muted">
            Oculta tarjetas sin borrar sus registros.
          </p>
        </div>

        <div className="border-l border-border pl-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-surface">
            <ChartNoAxesCombined className="h-5 w-5 text-foreground" />
          </div>

          <p className="text-sm font-medium text-foreground">
            Trading claro
          </p>

          <p className="mt-1.5 text-xs leading-5 text-text-muted">
            Sigue compras, ventas y resultados netos.
          </p>
        </div>
      </div>
    </div>
  )
}
