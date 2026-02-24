export type ContactSource = 'linkedin' | 'referral' | 'website' | 'event' | 'other'

export interface Company {
  name: string
  legalName?: string
  logo?: string
  city: string
  address: string
  ice: string
  rc?: string
  patente?: string
  cnss?: string
  taxId?: string
  bankName?: string
  bankAccount?: string
  bankSwift?: string
}

export interface Contact {
  phone: string
  personalAddress?: string
  imageUrl?: string
  source: ContactSource
}

export interface Client {
  id: number
  name: string
  email: string
  contact?: Contact | null
  company?: Company | null
  createdAt?: string
}

export interface ClientState {
  data: Client[]
  currentClient: Client | null
  isLoading: boolean
  isSaving: boolean
  error: string | null
}

export interface ClientRequest {
  name: string
  email: string
  contact: Contact
  company?: Company | null
}

export interface UpdateClient extends Partial<ClientRequest> {
  id: number
}
