import { NotLoggedHeroInfo } from './NotLoggedHeroInfo'
import { NotLoggedHeroVisual } from './NotLoggedHeroVisual'

export function NotLoggedHero() {
  return (
    <section className="overflow-hidden border-t border-white/10 bg-[#111111] bg-[radial-gradient(ellipse_at_80%_100%,#502f40,transparent_62%)] text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-20">
        <NotLoggedHeroInfo />
        <NotLoggedHeroVisual />
      </div>
    </section>
  )
}
