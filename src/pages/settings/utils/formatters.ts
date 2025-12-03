import type { CompanySettings } from '@redux/features/settings'

export function formatCompanyFullName(settings: CompanySettings): string {
  const { info } = settings
  if (!info?.companyName) return ''

  if (info.legalForm) {
    return `${info.companyName} (${info.legalForm})`
  }

  return info.companyName
}

export function formatFullAddress(settings: CompanySettings): string {
  const { address } = settings
  if (!address) return ''

  const parts = [
    address.line1,
    address.line2,
    address.city,
    address.postalCode,
    address.country,
  ].filter(Boolean)

  return parts.join(', ')
}

export function formatPhoneNumber(phone?: string): string {
  if (!phone) return '—'

  const cleaned = phone.replace(/\D/g, '')

  if (cleaned.startsWith('212') && cleaned.length === 12) {
    return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 4)} ${cleaned.slice(4, 6)} ${cleaned.slice(6, 8)} ${cleaned.slice(8, 10)} ${cleaned.slice(10)}`
  }

  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 6)} ${cleaned.slice(6, 8)} ${cleaned.slice(8)}`
  }

  return phone
}

export function formatCurrency(amount: number, currency?: string): string {
  const curr = currency ?? 'MAD'
  return new Intl.NumberFormat('fr-MA', {
    style: 'currency',
    currency: curr,
  }).format(amount)
}

export function formatShareCapital(settings: CompanySettings): string {
  const capital = settings.info?.shareCapital
  if (!capital) return '—'

  const amount = parseFloat(capital)
  if (isNaN(amount)) return capital

  return formatCurrency(amount, settings.tax?.currency ?? 'MAD')
}

export function getCurrencySymbol(currency: string): string {
  const symbols: Record<string, string> = {
    MAD: 'DH',
    EUR: '€',
    USD: '$',
    GBP: '£',
  }

  return symbols[currency] ?? currency
}

export function formatLegalIdentifiers(settings: CompanySettings): string[] {
  const { legal } = settings
  if (!legal) return []

  const identifiers: string[] = []

  if (legal.taxId) identifiers.push(`IF: ${legal.taxId}`)
  if (legal.patent) identifiers.push(`TP: ${legal.patent}`)
  if (legal.socialSecurity) identifiers.push(`CNSS: ${legal.socialSecurity}`)

  return identifiers
}
