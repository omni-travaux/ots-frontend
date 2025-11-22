/**
 * Settings validation utilities
 */

import type { CompanySettings } from '@redux/features/settings'

/**
 * Validate ICE number (Morocco)
 */
export function isValidICE(ice: string): boolean {
  // ICE should be 15 digits
  return /^\d{15}$/.test(ice)
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Validate phone number (Morocco format)
 */
export function isValidMoroccanPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '')
  
  // Should be 10 digits starting with 0, or 12 digits starting with 212
  return /^0[5-7]\d{8}$/.test(cleaned) || /^212[5-7]\d{8}$/.test(cleaned)
}

/**
 * Validate IBAN format
 */
export function isValidIBAN(iban: string): boolean {
  // Morocco IBAN: MA followed by 24 digits
  const cleaned = iban.replace(/\s/g, '').toUpperCase()
  return /^MA\d{24}$/.test(cleaned)
}

/**
 * Validate required company info fields
 */
export function hasRequiredCompanyInfo(settings: CompanySettings): boolean {
  const { info } = settings
  return !!(
    info?.nom_entreprise &&
    info?.forme_juridique
  )
}

/**
 * Validate required legal fields
 */
export function hasRequiredLegalInfo(settings: CompanySettings): boolean {
  const { legal } = settings
  return !!(legal?.ice && isValidICE(legal.ice))
}

/**
 * Validate required contact fields
 */
export function hasRequiredContactInfo(settings: CompanySettings): boolean {
  const { contact } = settings
  return !!(
    contact?.email &&
    isValidEmail(contact.email) &&
    contact?.telephone
  )
}

/**
 * Validate required address fields
 */
export function hasRequiredAddressInfo(settings: CompanySettings): boolean {
  const { address } = settings
  return !!(
    address?.ligne1 &&
    address?.ville &&
    address?.pays
  )
}

/**
 * Check if settings are complete
 */
export function isCompleteSettings(settings: CompanySettings): boolean {
  return (
    hasRequiredCompanyInfo(settings) &&
    hasRequiredLegalInfo(settings) &&
    hasRequiredContactInfo(settings) &&
    hasRequiredAddressInfo(settings)
  )
}

/**
 * Get completion percentage
 */
export function getSettingsCompletionPercentage(settings: CompanySettings): number {
  const checks = [
    hasRequiredCompanyInfo(settings),
    hasRequiredLegalInfo(settings),
    hasRequiredContactInfo(settings),
    hasRequiredAddressInfo(settings),
    !!settings.banking?.iban,
    !!settings.tax?.tva_par_defaut,
  ]
  
  const completed = checks.filter(Boolean).length
  return Math.round((completed / checks.length) * 100)
}

/**
 * Get missing fields
 */
export function getMissingFields(settings: CompanySettings): string[] {
  const missing: string[] = []
  
  if (!settings.info?.nom_entreprise) missing.push('Nom de l\'entreprise')
  if (!settings.info?.forme_juridique) missing.push('Forme juridique')
  if (!settings.legal?.ice) missing.push('ICE')
  if (!settings.contact?.email) missing.push('Email')
  if (!settings.contact?.telephone) missing.push('Téléphone')
  if (!settings.address?.ligne1) missing.push('Adresse')
  if (!settings.address?.ville) missing.push('Ville')
  if (!settings.address?.pays) missing.push('Pays')
  
  return missing
}
