// @/shared/components/navigation-hint.component.tsx

import { ArrowUpRight, ChevronRight } from 'lucide-react'

type NavigationHintProps = {
  variant?: 'forward' | 'diagonal'
  className?: string
}

export function NavigationHint({
  variant = 'diagonal',
  className = '',
}: NavigationHintProps) {
  const Icon = variant === 'forward' ? ChevronRight : ArrowUpRight

  return (
    <Icon
      aria-hidden="true"
      className={`size-4 shrink-0 text-text-muted/60 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-primary ${className}`}
    />
  )
}
