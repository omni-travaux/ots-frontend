import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import comppanyLogo1 from '@/assets/images/company-logos/1.png'
import face4 from '@/assets/images/faces/4.jpg'
import { clientApi } from '@/services/api/clientApi'
import type {
  Contact,
  ContactState,
  CreateCompanyClientPayload,
  CompanyClientResult,
  CreateContactInput,
  UpdateContactInput,
} from './client.types'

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
      created_at: '2022-03-10T09:00:00Z',
      updated_at: '2024-01-15T16:20:00Z',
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
      created_at: '2021-11-05T08:30:00Z',
      updated_at: '2024-02-05T13:15:00Z',
    },
  },
]

const contactInitialState: ContactState = {
  data: Contactstable,
  isLoading: false,
  isSaving: false,
  error: null,
}

export const createClientContact = createAsyncThunk<
  Contact,
  CreateContactInput,
  { rejectValue: string }
>('contacts/createClientContact', async (payload, { rejectWithValue }) => {
  try {
    return await clientApi.createContact(payload)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to create contact'
    return rejectWithValue(message)
  }
})

export const updateClientContact = createAsyncThunk<
  Contact,
  UpdateContactInput,
  { state: { contacts: ContactState }; rejectValue: string }
>('contacts/updateClientContact', async (payload, { getState, rejectWithValue }) => {
  const existing = getState().contacts.data.find(contact => contact.id === payload.id)
  if (!existing) {
    return rejectWithValue(`Contact with id ${payload.id} not found`)
  }
  try {
    return await clientApi.updateContact(existing, payload)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update contact'
    return rejectWithValue(message)
  }
})

export const createCompanyClient = createAsyncThunk<
  CompanyClientResult,
  CreateCompanyClientPayload,
  { rejectValue: string }
>('contacts/createCompanyClient', async (payload, { rejectWithValue }) => {
  try {
    return await clientApi.createCompanyClient(payload)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to create company'
    return rejectWithValue(message)
  }
})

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
  extraReducers: builder => {
    builder
      .addCase(createClientContact.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(createClientContact.fulfilled, (state, action) => {
        state.isSaving = false
        state.data.push(action.payload)
      })
      .addCase(createClientContact.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to create contact'
      })

      .addCase(updateClientContact.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(updateClientContact.fulfilled, (state, action) => {
        state.isSaving = false
        const idx = state.data.findIndex(contact => contact.id === action.payload.id)
        if (idx !== -1) state.data[idx] = action.payload
      })
      .addCase(updateClientContact.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to update contact'
      })

      .addCase(createCompanyClient.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(createCompanyClient.fulfilled, (state, action) => {
        state.isSaving = false
        const { company, createdContact, linkedContactIds } = action.payload

        if (createdContact) {
          state.data.push(createdContact)
        }

        linkedContactIds.forEach(id => {
          const existing = state.data.find(contact => contact.id === id)
          if (existing) {
            existing.company = company
          }
        })
      })
      .addCase(createCompanyClient.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to create company'
      })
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
