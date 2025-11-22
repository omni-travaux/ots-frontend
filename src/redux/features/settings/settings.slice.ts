import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { settingsApi } from '@/services/api/settingsApi'
import type { CompanySettings, UpdateSettingsInput } from './settings.types'

interface SettingsState {
  data: CompanySettings | null
  isLoading: boolean
  isSaving: boolean
  error: string | null
}

const initialState: SettingsState = {
  data: null,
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
  UpdateSettingsInput,
  { rejectValue: string }
>('settings/updateSettings', async (payload, { rejectWithValue }) => {
  try {
    return await settingsApi.updateSettings(payload)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update settings'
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
  },
})

export const { clearSettingsError } = settingsSlice.actions
export const settingsReducer = settingsSlice.reducer
