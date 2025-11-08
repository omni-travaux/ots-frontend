// Form data type for the wizard
export interface ClientFormData {
  [key: string]: string
  contactName: string
  contactEmail: string
  contactPhone: string
  contactRole: string
  personalAddress: string
  source: 'linkedin' | 'referral' | 'website' | 'event' | 'other'
  companyName: string
  companyLegalName: string
  companyCity: string
  companyAddress: string
  ice: string
  rc: string
  patente: string
  cnss: string
  taxId: string
  bankName: string
  bankAccount: string
  bankSwift: string
}

export interface SimpleContact {
  id: string | number
  name: string
  email: string
  phone: string
  role?: string
}
