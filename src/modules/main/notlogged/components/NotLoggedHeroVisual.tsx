// @/modules/main/notlogged/components/NotLoggedHeroVisual.tsx
import Image from 'next/image'
import {
  ArrowUpRight,
  BarChart3,
  Check,
  Eye,
  EyeOff,
  TrendingUp,
  Wallet,
} from 'lucide-react'

export function NotLoggedHeroVisual() {
  return (
    <div className="relative flex min-h-[690px] w-full items-center justify-center lg:min-h-[700px]">
      <div className="pointer-events-none absolute h-[34rem] w-[34rem] rounded-full bg-primary-soft/70 blur-3xl" />

      <div className="pointer-events-none absolute right-[8%] top-[10%] h-64 w-64 rounded-full border border-primary/10" />

      <div className="pointer-events-none absolute bottom-[5%] left-[10%] h-72 w-72 rounded-full border border-primary/10" />

      <div className="relative z-10 w-[min(68%,380px)] rotate-[4deg]">
        <div className="rounded-[2.75rem] border border-border bg-background p-3 shadow-2xl shadow-foreground/15">
          <div className="overflow-hidden rounded-[2.25rem] border border-border bg-surface">
            <div className="px-5 pb-6 pt-7">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-text-muted">Vista de ejemplo</p>

                  <p className="mt-1.5 text-xl font-semibold tracking-tight text-foreground">
                    Tu dinero, más claro.
                  </p>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-background">
                  <Wallet className="h-4 w-4" />
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-background p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-text-muted">Total del periodo</p>

                  <TrendingUp className="h-4 w-4 text-primary" />
                </div>

                <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
                  $30,916.50
                </p>
                <div className="mt-3 flex items-center gap-3 text-[10px]">
                  <span className="inline-flex items-center gap-1 text-trading-positive">
                    <Check className="size-3" /> Pagado
                  </span>
                  <span className="inline-flex items-center gap-1 text-primary">
                    <span className="size-1.5 rounded-full bg-primary" />{' '}
                    Pendiente
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-medium text-foreground">
                    Mis tarjetas
                  </p>

                  <span className="text-xs text-primary">4 visibles</span>
                </div>

                <div className="divide-y divide-border rounded-2xl bg-background px-4">
                  <div className="flex items-center gap-3 py-4">
                    <div className="relative h-9 w-14 shrink-0 overflow-hidden rounded-md border border-black/10 shadow-sm">
                      <Image
                        src="/images/cards/Banamex-Oro.png"
                        alt="Tarjeta Oro Banamex"
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        Oro · Banamex
                      </p>

                      <p className="mt-0.5 text-xs text-text-muted">
                        $21,004.00
                      </p>
                    </div>

                    <Eye className="h-4 w-4 text-text-muted" />
                  </div>

                  <div className="flex items-center gap-3 py-4">
                    <div className="relative h-9 w-14 shrink-0 overflow-hidden rounded-md border border-black/10 opacity-70 shadow-sm">
                      <Image
                        src="/images/cards/Banamex-Clásica.png"
                        alt="Tarjeta Clásica Banamex"
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        Clásica · Banamex
                      </p>

                      <p className="mt-0.5 text-xs text-text-muted">
                        Tarjeta oculta
                      </p>
                    </div>

                    <EyeOff className="h-4 w-4 text-text-muted" />
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-background p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-text-muted">Trading · USA</p>
                  <span className="rounded-full bg-trading-positive-soft px-2 py-1 text-[10px] font-medium text-trading-positive">
                    Proyección neta
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3 rounded-xl border border-border px-3 py-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface">
                    <Image
                      src="/icons/app/instruments/apple.svg"
                      alt="Apple"
                      width={20}
                      height={20}
                      className="h-5 w-5"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      AAPL · Apple
                    </p>
                    <p className="mt-0.5 text-xs text-text-muted">
                      Comisiones incluidas
                    </p>
                  </div>
                  <p className="inline-flex items-center gap-0.5 text-sm font-semibold text-trading-positive">
                    <ArrowUpRight className="size-4" /> $22.66
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute left-[2%] top-[18%] z-20 hidden w-40 -rotate-6 rounded-2xl border border-border bg-background p-4 shadow-xl shadow-foreground/10 sm:block">
        <div className="flex items-center justify-between">
          <p className="text-xs text-text-muted">Gastos</p>

          <BarChart3 className="h-4 w-4 text-primary" />
        </div>

        <div className="mt-5 flex h-16 items-end gap-1.5">
          <span className="h-7 flex-1 rounded-t bg-primary-soft" />
          <span className="h-11 flex-1 rounded-t bg-primary-soft" />
          <span className="h-8 flex-1 rounded-t bg-primary-soft" />
          <span className="h-14 flex-1 rounded-t bg-primary" />
          <span className="h-10 flex-1 rounded-t bg-primary-soft" />
        </div>
      </div>

      <div className="absolute right-[-2%] top-[38%] z-20 hidden w-44 rotate-3 rounded-2xl border border-border bg-background p-4 shadow-xl shadow-foreground/10 sm:block">
        <p className="text-xs text-text-muted">Compras MSI</p>

        <div className="mt-4 flex items-end gap-1.5">
          <span className="h-5 flex-1 rounded-t bg-primary-soft" />
          <span className="h-8 flex-1 rounded-t bg-primary-soft" />
          <span className="h-11 flex-1 rounded-t bg-primary-soft" />
          <span className="h-14 flex-1 rounded-t bg-primary" />
        </div>

        <div className="mt-4 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />

          <p className="text-xs font-medium text-foreground">
            10 de 12 mensualidades
          </p>
        </div>
      </div>

      <div className="absolute bottom-[9%] right-[2%] z-20 hidden w-48 rounded-2xl bg-foreground p-5 text-background shadow-xl shadow-foreground/20 sm:block">
        <span className="mb-8 block h-2 w-2 rounded-full bg-primary" />

        <p className="text-sm font-medium leading-6">
          Tus tarjetas y tu portafolio,
          <br />
          bajo control.
        </p>
      </div>
    </div>
  )
}
