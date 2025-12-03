import type { Address, BankingInfo, LegalIdentifiers } from '@redux/shared'

export interface CompanyInfo {
  companyName: string
  legalForm: string
  shareCapital?: string
  logoUrl?: string
}

export interface CompanyContact {
  phone?: string
  mobilePhone?: string
  email?: string
  website?: string
}

export interface DocumentSettings {
  quotePrefix?: string
  nextQuoteNumber?: number
  invoicePrefix?: string
  nextInvoiceNumber?: number
  deliveryPrefix?: string
  nextDeliveryNumber?: number
  legalNotice?: string
}

export interface PaymentSettings {
  paymentTerms?: string
  paymentMethods?: string[]
}

export interface TaxSettings {
  defaultVat: number
  currency: string // 'MAD', 'EUR', 'USD'
  currencySymbol: string // 'DH', '€', '$'
}

export interface DisplaySettings {
  showLogo?: boolean
  showVat?: boolean
  showDiscount?: boolean
  dateFormat?: string // 'DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'
  defaultLanguage?: string // 'fr', 'ar', 'en'
}

export interface CompanySettings {
  id?: number
  version?: number
  info: CompanyInfo
  contact: CompanyContact
  address: Address
  legal: LegalIdentifiers
  banking: BankingInfo
  tax: TaxSettings
  payment: PaymentSettings
  display: DisplaySettings
  documents: DocumentSettings
  createdAt?: string
  updatedAt?: string
}

export type UpdateSettingsInput = Partial<CompanySettings>
