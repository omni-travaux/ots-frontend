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

export interface TaxSettings {
  defaultVat: number
  currency: string
  currencySymbol: string
}

export interface PdfTemplateSettings {
  headerEnabled?: boolean
  showLogo?: boolean
  showTagline?: boolean
  showAddress?: boolean
  showDivider?: boolean
  showVat?: boolean
  showPaymentInfo?: boolean
  showSignature?: boolean
  showPageNumbers?: boolean
  pageNumberFormat?: string
  quotePrefix?: string
  nextQuoteNumber?: number
  invoicePrefix?: string
  nextInvoiceNumber?: number
  deliveryPrefix?: string
  nextDeliveryNumber?: number
  legalNotice?: string
  showDiscount?: boolean
  dateFormat?: string
  signatureText?: string
  tableHeaders?: string[]
  tableColumnWidths?: number[]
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
  pdfTemplate?: PdfTemplateSettings
  createdAt?: string
  updatedAt?: string
}

export type UpdateSettingsInput = Partial<CompanySettings>
