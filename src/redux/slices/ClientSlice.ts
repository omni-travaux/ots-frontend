import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import comppanyLogo1 from '@/assets/images/company-logos/1.png'
import face4 from '@/assets/images/faces/4.jpg'

export interface Contact {
  id: number
  name: string
  role?: string
  email: string
  phone: string
  personal_address?: string
  image_url?: string
  company?: Company
  source: 'linkedin' | 'referral' | 'website' | 'event' | 'other'
  created_at: string
  updated_at: string
}

export interface Company {
  id: string
  name: string // Commercial name
  legal_name?: string // Legal name for contracts/invoices
  logo?: string
  // Address
  city: string
  address: string
  // Moroccan identifiers (for invoicing)
  ice: string // Required - 15 digits
  rc?: string // Registre de Commerce
  patente?: string // Tax license
  cnss?: string // Social security number
  tax_id?: string // IF - Identifiant Fiscal
  // Banking info
  bank_name?: string
  bank_account?: string // RIB/IBAN
  bank_swift?: string // SWIFT/BIC
  primary_contact?: string
  created_at: Date
  updated_at: Date
}

export interface ContactState {
  data: Contact[]
  isLoading: boolean
  error: string | null
}

export const Contactstable: Contact[] = [
  {
    id: 1,
    name: 'Karim Benjelloun',
    role: 'Chief Technology Officer',
    email: 'karim.benjelloun@example.ma',
    phone: '+212-661-123456',
    personal_address: '123 Avenue Hassan II, Casablanca 20000, Morocco',
    image_url: face4,
    source: 'linkedin',
    created_at: '2023-05-15T10:30:00Z',
    updated_at: '2024-01-20T14:25:00Z',
    company: {
      id: 'comp-1a2b3c4d-5e6f-7g8h',
      name: 'TechMaroc Solutions',
      legal_name: 'TechMaroc Solutions SARL',
      logo: face4,
      city: 'Casablanca',
      address: 'Tour Hassan, Angle Boulevard Zerktouni et Boulevard Al Massira, Casablanca',
      ice: '001234567890123',
      rc: 'Casablanca 12345',
      patente: '12345678',
      cnss: 'J123456789',
      tax_id: 'IF12345678',
      bank_name: 'Attijariwafa Bank',
      bank_account: '007-123-456789012345-93',
      bank_swift: 'AWBMAMAC',
      primary_contact: '1a2b3c4d-5e6f-7g8h-9i0j-k1l2m3n4o5p6',
      created_at: new Date('2022-03-10T09:00:00Z'),
      updated_at: new Date('2024-01-15T16:20:00Z'),
    },
  },
  {
    id: 2,
    name: 'Amina El Fassi',
    role: 'Marketing Director',
    email: 'amina.elfassi@example.ma',
    phone: '+212-662-987654',
    personal_address: '45 Rue Mohammed V, Rabat 10000, Morocco',
    image_url: face4,
    source: 'event',
    created_at: '2023-08-22T14:15:00Z',
    updated_at: '2024-02-10T11:45:00Z',
    company: {
      id: 'comp-2b3c4d5e-6f7g-8h9i',
      name: 'MarocExport',
      legal_name: 'MarocExport SA',
      logo: comppanyLogo1,
      city: 'Rabat',
      address: 'Immeuble Nabih, Avenue Annakhil, Hay Riad, Rabat',
      ice: '009876543210987',
      rc: 'Rabat 67890',
      patente: '87654321',
      cnss: 'J987654321',
      tax_id: 'IF87654321',
      bank_name: 'BMCE Bank of Africa',
      bank_account: '008-987-654321098765-12',
      bank_swift: 'BKAMMAMR',
      primary_contact: '2b3c4d5e-6f7g-8h9i-0j1k-l2m3n4o5p6q7',
      created_at: new Date('2021-11-05T08:30:00Z'),
      updated_at: new Date('2024-02-05T13:15:00Z'),
    },
  },
]

const contactInitialState: ContactState = {
  data: Contactstable,
  isLoading: false,
  error: null,
}

const contactSlice = createSlice({
  name: 'contacts',
  initialState: contactInitialState,
  reducers: {
    setContacts: (state, action: PayloadAction<Contact[]>) => {
      state.data = action.payload
    },
    fetchContactsStart: state => {
      state.isLoading = true
      state.error = null
    },
    fetchContactsSuccess: (state, action: PayloadAction<Contact[]>) => {
      state.isLoading = false
      state.data = action.payload
    },
    fetchContactsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false
      state.error = action.payload
    },
    addContact: (state, action: PayloadAction<Contact>) => {
      state.data.push(action.payload)
    },
    removeContact: (state, action: PayloadAction<number>) => {
      state.data = state.data.filter(c => c.id !== action.payload)
    },
    updateContact: (state, action: PayloadAction<Contact>) => {
      const idx = state.data.findIndex(c => c.id === action.payload.id)
      if (idx !== -1) state.data[idx] = action.payload
    },
  },
})

export const {
  setContacts,
  fetchContactsStart,
  fetchContactsSuccess,
  fetchContactsFailure,
  addContact,
  removeContact,
  updateContact,
} = contactSlice.actions

export const contactReducer = contactSlice.reducer
