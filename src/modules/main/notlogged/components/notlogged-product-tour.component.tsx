// @/modules/main/notlogged/components/notlogged-product-tour.component.tsx

import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  ChartNoAxesCombined,
  CreditCard,
  EyeOff,
  Layers3,
  ReceiptText,
  TrendingUp,
} from 'lucide-react'

const features = [
  {
    icon: CreditCard,
    eyebrow: 'Tarjetas',
    title: 'Tu cartera, a tu manera',
    description:
      'Organiza tus tarjetas y sus estados de cuenta. Oculta las que ya no usas sin borrar sus movimientos ni su historial.',
    visual: (
      <div className="space-y-2 rounded-2xl border border-border bg-background p-3">
        <div className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2.5">
          <span className="relative h-8 w-12 shrink-0 overflow-hidden rounded-md border border-black/10 shadow-sm">
            <Image
              src="/images/cards/Banamex-Oro.png"
              alt="Tarjeta Oro Banamex"
              fill
              sizes="48px"
              className="object-cover"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-semibold text-foreground">Oro · Banamex</span>
            <span className="mt-0.5 block text-[10px] text-text-muted">Visible en tus resúmenes</span>
          </span>
          <CreditCard className="size-4 text-primary" />
        </div>
        <div className="flex items-center gap-3 rounded-xl px-3 py-2.5">
          <span className="relative h-8 w-12 shrink-0 overflow-hidden rounded-md border border-black/10 opacity-70 shadow-sm">
            <Image
              src="/images/cards/Banamex-Clásica.png"
              alt="Tarjeta Clásica Banamex"
              fill
              sizes="48px"
              className="object-cover"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-semibold text-foreground">Clásica · Banamex</span>
            <span className="mt-0.5 block text-[10px] text-text-muted">Historial conservado</span>
          </span>
          <EyeOff className="size-4 text-text-muted" />
        </div>
      </div>
    ),
  },
  {
    icon: ReceiptText,
    eyebrow: 'Deudas y MSI',
    title: 'Entiende cada periodo',
    description:
      'Explora gastos por categoría y tarjeta, revisa la evolución mensual y sigue cuánto llevas pagado de cada compra a meses.',
    visual: (
      <div className="rounded-2xl border border-border bg-background p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-text-muted">Avance de MSI</span>
          <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-medium text-primary">10 de 12</span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface">
          <div className="h-full w-5/6 rounded-full bg-primary" />
        </div>
        <div className="mt-4 flex items-end justify-between gap-3">
          <span>
            <span className="block text-[10px] text-text-muted">Mensualidad</span>
            <span className="mt-1 block text-sm font-semibold tabular-nums text-foreground">$1,028.00</span>
          </span>
          <span className="text-right">
            <span className="block text-[10px] text-text-muted">Pendientes</span>
            <span className="mt-1 block text-sm font-semibold text-primary">2 pagos</span>
          </span>
        </div>
      </div>
    ),
  },
  {
    icon: ChartNoAxesCombined,
    eyebrow: 'Trading',
    title: 'Sigue tus operaciones con contexto',
    description:
      'Lleva compras y ventas de los mercados de México y Estados Unidos. Consulta el resultado realizado y estima el neto de una venta considerando comisiones y costo FIFO.',
    visual: (
      <div className="rounded-2xl border border-border bg-background p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-text-muted">Mercados separados</span>
          <span className="flex gap-1.5">
            <span className="rounded-full bg-surface px-2 py-1 text-[10px] font-medium text-foreground">MX</span>
            <span className="rounded-full bg-surface px-2 py-1 text-[10px] font-medium text-foreground">USA</span>
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-trading-positive-soft px-3 py-3">
          <span className="min-w-0">
            <span className="block text-[10px] text-text-muted">Proyección de venta</span>
            <span className="mt-1 block truncate text-sm font-semibold text-foreground">Neto después de comisiones</span>
          </span>
          <TrendingUp className="ml-3 size-5 shrink-0 text-trading-positive" />
        </div>
      </div>
    ),
  },
]

export function NotLoggedProductTour() {
  return (
    <section className="border-y border-border bg-surface/55 px-6 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Finanzas conectadas
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Todo lo importante, en su contexto.
          </h2>
          <p className="mt-4 text-sm leading-6 text-text-muted sm:text-base">
            Administra tus deudas y tu portafolio desde una experiencia clara, con
            herramientas pensadas para cada parte de tus finanzas.
          </p>
        </header>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <article
                key={feature.eyebrow}
                className="flex h-full flex-col rounded-3xl border border-border bg-background p-5 shadow-sm shadow-black/[0.025] sm:p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                    <Icon className="size-5" />
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                    {feature.eyebrow}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 min-h-20 text-sm leading-6 text-text-muted">
                  {feature.description}
                </p>
                <div className="mt-5 flex-1">{feature.visual}</div>
              </article>
            )
          })}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-5 rounded-3xl bg-foreground px-6 py-7 text-background sm:flex-row sm:px-8">
          <div className="flex items-start gap-3">
            <Layers3 className="mt-1 size-5 shrink-0 text-primary" />
            <div>
              <h3 className="text-lg font-semibold">Empieza con una vista más clara.</h3>
              <p className="mt-1 text-sm text-background/65">
                Registra tus tarjetas y operaciones a tu ritmo.
              </p>
            </div>
          </div>
          <Link
            href="/auth/register"
            className="group inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            Crear cuenta
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  )
}
