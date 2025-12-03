import type { CompanySettings } from '@redux/features/settings'

export function isValidICE(ice: string): boolean {
  // ICE should be 15 digits
  return /^\d{15}$/.test(ice)
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function isValidMoroccanPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '')
  return /^0[5-7]\d{8}$/.test(cleaned) || /^212[5-7]\d{8}$/.test(cleaned)
}

export function isValidIBAN(iban: string): boolean {
  const cleaned = iban.replace(/\s/g, '').toUpperCase()
  return /^MA\d{24}$/.test(cleaned)
}

export function hasRequiredCompanyInfo(settings: CompanySettings): boolean {
  const { info } = settings
  return !!(info?.companyName && info?.legalForm)
}

export function hasRequiredLegalInfo(settings: CompanySettings): boolean {
  const { legal } = settings
  // All legal fields are optional, so return true if legal object exists
  return !!legal
}

export function hasRequiredContactInfo(settings: CompanySettings): boolean {
  const { contact } = settings
  return !!(contact?.email && isValidEmail(contact.email))
}

export function hasRequiredAddressInfo(settings: CompanySettings): boolean {
  const { address } = settings
  return !!(address?.line1 && address?.city && address?.country)
}

export function isCompleteSettings(settings: CompanySettings): boolean {
  return (
    hasRequiredCompanyInfo(settings) &&
    hasRequiredContactInfo(settings) &&
    hasRequiredAddressInfo(settings)
  )
}

export function getSettingsCompletionPercentage(settings: CompanySettings): number {
  const checks = [
    hasRequiredCompanyInfo(settings),
    hasRequiredContactInfo(settings),
    hasRequiredAddressInfo(settings),
    !!settings.banking?.accountNumber,
    !!settings.tax?.defaultVat,
  ]

  const completed = checks.filter(Boolean).length
  return Math.round((completed / checks.length) * 100)
}

export function getMissingFields(settings: CompanySettings): string[] {
  const missing: string[] = []

  if (!settings.info?.companyName) missing.push("Nom de l'entreprise")
  if (!settings.info?.legalForm) missing.push('Forme juridique')
  if (!settings.contact?.email) missing.push('Email')
  if (!settings.address?.line1) missing.push('Adresse')
  if (!settings.address?.city) missing.push('Ville')
  if (!settings.address?.country) missing.push('Pays')

  return missing
}
