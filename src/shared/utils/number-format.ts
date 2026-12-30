const currencies = new Map<string, Intl.NumberFormat>()
const quantity = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 8 })
const exchange = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 4, maximumFractionDigits: 4 })
const compact = new Intl.NumberFormat('es-MX', { notation: 'compact', maximumFractionDigits: 0 })
const compactMxn = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatCompactAmount(value: number) {
  return compact.format(value)
}

export function formatCompactMoney(value: number) {
  return compactMxn.format(value)
}

export function formatExchangeRate(value: number) {
  return exchange.format(value)
}

export function formatMoney(value: number | null, currency = 'MXN', digits = 2, currencyDisplay: 'symbol' | 'code' = 'symbol'): string {
  if (value === null) return '—'
  const key = currency + ':' + digits + ':' + currencyDisplay
  let formatter = currencies.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency,
      currencyDisplay,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })
    currencies.set(key, formatter)
  }
  return formatter.format(value)
}

export function formatTradingMoney(value: number, currency: string, digits = 2) {
  return formatMoney(value, currency, digits, 'code')
}

export function formatQuantity(value: number) {
  return quantity.format(value)
}
