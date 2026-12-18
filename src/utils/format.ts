export function money(value: number, locale: string) {
  return value.toLocaleString(locale, {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  })
}

export function visitDate(value: string, locale: string) {
  return new Date(value + 'T00:00:00').toLocaleDateString(locale, { dateStyle: 'medium' })
}
