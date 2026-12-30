import Image from 'next/image'
import Link from 'next/link'

type Props = {
  href?: '/main' | '/'
  compact?: boolean
  onClick?: () => void
}

export function AppBrand({ href = '/main', compact = false, onClick }: Props) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="Isha · Inicio"
      className="group inline-flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      <Image
        src="/icons/app/IshaS.svg"
        alt=""
        width={48}
        height={48}
        unoptimized
        className={`rounded-[22%] object-contain ring-1 ring-black/10 transition-shadow group-hover:ring-primary/60 ${compact ? 'size-9' : 'size-10 sm:size-12'}`}
      />
      <span className={`font-semibold tracking-[0.2em] ${compact ? 'text-sm' : 'text-base sm:text-lg'}`}>
        ISHA
      </span>
    </Link>
  )
}
