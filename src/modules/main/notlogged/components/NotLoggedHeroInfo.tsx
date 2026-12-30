import Link from 'next/link'
import { ArrowDown, ArrowRight } from 'lucide-react'

export function NotLoggedHeroInfo() {
  return (
    <div className="max-w-xl">
      <h1 className="text-[clamp(2.6rem,5.2vw,4.75rem)] leading-[1.04] font-semibold tracking-[-0.055em]">
        Tus finanzas,
        <span className="block text-[#efb9cc]">más claras.</span>
      </h1>
      <p className="mt-5 max-w-md text-base leading-7 text-white/75 sm:text-lg">
        Consulta cuánto gastaste, qué pagos se acercan y cómo va tu portafolio en México y Estados Unidos.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-5">
        <Link href="/auth/register" className="inline-flex h-12 items-center gap-3 rounded-xl bg-white px-5 text-sm font-semibold text-[#171417] transition-colors hover:bg-[#f8e4ec]">
          Crear cuenta <ArrowRight className="size-4" aria-hidden />
        </Link>
        <a href="#funciones" className="inline-flex items-center gap-2 py-3 text-sm font-medium text-white/80 hover:text-white">
          Ver funciones <ArrowDown className="size-4" aria-hidden />
        </a>
      </div>
    </div>
  )
}
