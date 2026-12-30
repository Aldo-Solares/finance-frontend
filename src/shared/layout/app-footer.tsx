import { AppBrand } from '@/shared/layout/app-brand'

export function AppFooter({ home = '/main' }: { home?: '/main' | '/' }) {
  return (
    <footer className="shrink-0 border-t border-border bg-background px-4 py-5 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-5">
          <AppBrand compact href={home} />
          <p className="hidden border-l border-border pl-5 text-xs text-text-muted sm:block">
            Tus finanzas, más claras.
          </p>
        </div>
        <small className="text-xs text-text-muted">© {new Date().getFullYear()} Isha Finance</small>
      </div>
    </footer>
  )
}
