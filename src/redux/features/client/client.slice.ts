import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { clientApi } from '@/services/api/clientApi'
import type { ClientState, ClientRequest, Client, UpdateClient } from './client.types'

export const initClients: Client[] = []

const clientInitialState: ClientState = {
  data: initClients,
  currentClient: null,
  isLoading: false,
  isSaving: false,
  error: null,
}

export const createClient = createAsyncThunk<Client, ClientRequest, { rejectValue: string }>(
  'clients/createClient',
  async (payload, { rejectWithValue }) => {
    try {
      return await clientApi.createClient(payload)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create client'
      return rejectWithValue(message)
    }
  }
)

export const updateClient = createAsyncThunk<
  Client,
  UpdateClient,
  { state: { clients: ClientState }; rejectValue: string }
>('clients/updateClient', async (payload, { getState, rejectWithValue }) => {
  const existing = getState().clients.data.find(client => client.id === payload.id)
  if (!existing) {
    return rejectWithValue(`Client with id ${payload.id} not found`)
  }
  try {
    return await clientApi.updateClient(payload)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update client'
    return rejectWithValue(message)
  }
})

export const fetchClients = createAsyncThunk<
  Client[],
  { page?: number; size?: number; search?: string },
  { rejectValue: string }
>('clients/fetchClients', async (params = {}, { rejectWithValue }) => {
  try {
    const { page = 0, size = 100, search } = params
    const response = await clientApi.fetchClients(page, size, search)
    return response.content
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to fetch clients'
    return rejectWithValue(message)
  }
})

export const fetchClientById = createAsyncThunk<Client, number, { rejectValue: string }>(
  'clients/fetchClientById',
  async (id, { rejectWithValue }) => {
    try {
      return await clientApi.getClientById(id)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to fetch client'
      return rejectWithValue(message)
    }
  }
)

export const deleteClient = createAsyncThunk<number, number, { rejectValue: string }>(
  'clients/deleteClient',
  async (clientId, { rejectWithValue }) => {
    try {
      await clientApi.deleteClient(clientId)
      return clientId
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to delete client'
      return rejectWithValue(message)
    }
  }
)

const clientSlice = createSlice({
  name: 'clients',
  initialState: clientInitialState,
  reducers: {
    clearCurrentClient: state => {
      state.currentClient = null
    },
  },
  extraReducers: builder => {
    builder
      .addCase(createClient.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(createClient.fulfilled, (state, action) => {
        state.isSaving = false
        state.data.push(action.payload)
      })
      .addCase(createClient.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to create client'
      })

      .addCase(updateClient.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(updateClient.fulfilled, (state, action) => {
        state.isSaving = false
        const idx = state.data.findIndex(client => client.id === action.payload.id)
        if (idx !== -1) state.data[idx] = action.payload
      })
      .addCase(updateClient.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to update client'
      })
      .addCase(fetchClients.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchClients.fulfilled, (state, action) => {
        state.isLoading = false
        state.data = action.payload
      })
      .addCase(fetchClients.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload ?? action.error.message ?? 'Unable to fetch clients'
      })
      .addCase(fetchClientById.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchClientById.fulfilled, (state, action) => {
        state.isLoading = false
        state.currentClient = action.payload
      })
      .addCase(fetchClientById.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload ?? action.error.message ?? 'Unable to fetch client'
      })

      .addCase(deleteClient.pending, state => {
        state.isSaving = true
        state.error = null
      })
      .addCase(deleteClient.fulfilled, (state, action) => {
        state.isSaving = false
        state.data = state.data.filter(client => client.id !== action.payload)
      })
      .addCase(deleteClient.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload ?? action.error.message ?? 'Unable to delete client'
      })
  },
})

export const { clearCurrentClient } = clientSlice.actions
export const clientReducer = clientSlice.reducer
