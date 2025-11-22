/**
 * Settings formatting utilities
 */

import type { CompanySettings } from '@redux/features/settings'

/**
 * Format company name with legal form
 */
export function formatCompanyFullName(settings: CompanySettings): string {
  const { info } = settings
  if (!info?.nom_entreprise) return ''
  
  if (info.forme_juridique) {
    return `${info.nom_entreprise} (${info.forme_juridique})`
  }
  
  return info.nom_entreprise
}

/**
 * Format full address
 */
export function formatFullAddress(settings: CompanySettings): string {
  const { address } = settings
  if (!address) return ''
  
  const parts = [
    address.ligne1,
    address.ligne2,
    address.ville,
    address.code_postal,
    address.pays,
  ].filter(Boolean)
  
  return parts.join(', ')
}

/**
 * Format phone number for display
 */
export function formatPhoneNumber(phone?: string): string {
  if (!phone) return '—'
  
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '')
  
  // Format as: +212 6XX XX XX XX (Morocco format)
  if (cleaned.startsWith('212') && cleaned.length === 12) {
    return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 4)} ${cleaned.slice(4, 6)} ${cleaned.slice(6, 8)} ${cleaned.slice(8, 10)} ${cleaned.slice(10)}`
  }
  
  // Format as: 06XX XX XX XX
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 6)} ${cleaned.slice(6, 8)} ${cleaned.slice(8)}`
  }
  
  return phone
}

/**
 * Format currency amount
 */
export function formatCurrency(amount: number, currency?: string): string {
  const curr = currency ?? 'MAD'
  return new Intl.NumberFormat('fr-MA', {
    style: 'currency',
    currency: curr,
  }).format(amount)
}

/**
 * Format capital social
 */
export function formatCapitalSocial(settings: CompanySettings): string {
  const capital = settings.info?.capital_social
  if (!capital) return '—'
  
  const amount = parseFloat(capital)
  if (isNaN(amount)) return capital
  
  return formatCurrency(amount, settings.tax?.devise ?? 'MAD')
}

/**
 * Get currency symbol
 */
export function getCurrencySymbol(currency: string): string {
  const symbols: Record<string, string> = {
    MAD: 'DH',
    EUR: '€',
    USD: '$',
    GBP: '£',
  }
  
  return symbols[currency] ?? currency
}

/**
 * Format legal identifiers for display
 */
export function formatLegalIdentifiers(settings: CompanySettings): string[] {
  const { legal } = settings
  if (!legal) return []
  
  const identifiers: string[] = []
  
  if (legal.ice) identifiers.push(`ICE: ${legal.ice}`)
  if (legal.rc) identifiers.push(`RC: ${legal.rc}`)
  if (legal.if) identifiers.push(`IF: ${legal.if}`)
  if (legal.tp) identifiers.push(`TP: ${legal.tp}`)
  if (legal.cnss) identifiers.push(`CNSS: ${legal.cnss}`)
  
  return identifiers
}
