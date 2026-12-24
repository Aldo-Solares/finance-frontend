// @/shared/inputs/field-label.component.tsx
export function FieldLabel({ htmlFor, children, required = false }: {
  htmlFor: string
  children: React.ReactNode
  required?: boolean
}) {
  return <label htmlFor={htmlFor} className="mb-2 block text-sm font-semibold text-foreground">
    {children}{required && <span className="ml-1 text-trading-negative" aria-hidden="true">*</span>}
  </label>
}
