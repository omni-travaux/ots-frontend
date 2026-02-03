import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { settingsApi } from '@/services/api/settingsApi'
import type { CompanySettings, UpdateSettingsInput } from './settings.types'

interface SettingsState {
  data: CompanySettings | null
  isLoading: boolean
  isSaving: boolean
  error: string | null
}

export const defaultSettings: CompanySettings = {
  info: {
    companyName: '',
    legalForm: '',
    shareCapital: '',
    logoUrl: '',
  },
  contact: {
    email: '',
    phone: '',
    mobilePhone: '',
    website: '',
  },
  address: {
    line1: '',
    line2: '',
    city: '',
    postalCode: '',
    country: '',
  },
  legal: {
    ice: '',
    rc: '',
    taxId: '',
    patent: '',
    socialSecurity: '',
  },
  banking: {
    bankName: '',
    accountNumber: '',
    rib: '',
    swiftBic: '',
  },
  tax: {
    currency: '',
    currencySymbol: '',
    defaultVat: 0,
  },
  pdfTemplate: undefined,
}

const initialState: SettingsState = {
  data: defaultSettings,
  isLoading: false,
  isSaving: false,
  error: null,
}

export const fetchSettings = createAsyncThunk<CompanySettings, void, { rejectValue: string }>(
  'settings/fetchSettings',
  async (_, { rejectWithValue }) => {
    try {
      return await settingsApi.fetchSettings()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to fetch settings'
      return rejectWithValue(message)
    }
  }
)

export const updateSettings = createAsyncThunk<
  CompanySettings,
  { input: UpdateSettingsInput; logo?: File },
  { rejectValue: string }
>('settings/updateSettings', async ({ input, logo }, { rejectWithValue }) => {
  try {
    return await settingsApi.updateSettings(input, logo)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update settings'
    return rejectWithValue(message)
  }
})

export const createSettings = createAsyncThunk<
  CompanySettings,
  { input: CompanySettings; logo?: File },
  { rejectValue: string }
>('settings/createSettings', async ({ input, logo }, { rejectWithValue }) => {
  try {
    return await settingsApi.createSettings(input, logo)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to create settings'
    return rejectWithValue(message)
  }
})

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    clearSettingsError: state => {
      state.error = null
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchSettings.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.isLoading = false
        state.data = action.payload
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload ?? action.error.message ?? 'Unable to fetch settings'
      })

      .addCase(updateSettings.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(updateSettings.fulfilled, (state, action) => {
        state.isSaving = false
        state.data = action.payload
      })
      .addCase(updateSettings.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to update settings'
      })

      .addCase(createSettings.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(createSettings.fulfilled, (state, action) => {
        state.isSaving = false
        state.data = action.payload
      })
      .addCase(createSettings.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to create settings'
      })
  },
})

export const { clearSettingsError } = settingsSlice.actions
export const settingsReducer = settingsSlice.reducer
