export type ContactSource = 'linkedin' | 'referral' | 'website' | 'event' | 'other'

export interface Company {
  id: string
  name: string
  legal_name?: string
  logo?: string
  city: string
  address: string
  ice: string
  rc?: string
  patente?: string
  cnss?: string
  tax_id?: string
  bank_name?: string
  bank_account?: string
  bank_swift?: string
  primary_contact?: string
  created_at: string
  updated_at: string
}

export interface Contact {
  id: number
  name: string
  role?: string
  email: string
  phone: string
  personal_address?: string
  image_url?: string
  company?: Company
  source: ContactSource
  created_at: string
  updated_at: string
}

export interface ContactState {
  data: Contact[]
  isLoading: boolean
  isSaving: boolean
  error: string | null
}

export interface CreateContactInput {
  name: string
  email: string
  phone: string
  source: ContactSource
  role?: string
  personal_address?: string
  image_url?: string
}

export interface UpdateContactInput extends Partial<CreateContactInput> {
  id: number
  company?: Company | null
}

export interface CreateCompanyInput {
  name: string
  city: string
  address: string
  ice: string
  legal_name?: string
  logo?: string
  rc?: string
  patente?: string
  cnss?: string
  tax_id?: string
  bank_name?: string
  bank_account?: string
  bank_swift?: string
}

export interface CreateCompanyClientPayload {
  company: CreateCompanyInput
  existingContactIds: number[]
  newContact?: CreateContactInput
}

export interface CompanyClientResult {
  company: Company
  createdContact?: Contact
  linkedContactIds: number[]
}
