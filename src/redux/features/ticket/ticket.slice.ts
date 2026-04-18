import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { ticketApi } from '@/services/api/ticketApi'
import type { TicketQueryParams } from '@/services/api/ticketApi'
import type {
  TicketState,
  TicketDto,
  TicketSummaryDto,
  CreateTicketRequest,
  UpdateTicketRequest,
  AddCommentRequest,
} from './ticket.types'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const errMsg = (err: unknown): string => (err instanceof Error ? err.message : 'Erreur')

const summaryFromDto = (dto: TicketDto, commentCount?: number): TicketSummaryDto => ({
  id: dto.id,
  title: dto.title,
  description: dto.description,
  type: dto.type,
  priority: dto.priority,
  status: dto.status,
  assignedTo: dto.assignedTo,
  projectId: dto.projectId,
  projectName: dto.projectName,
  commentCount: commentCount ?? dto.comments.length,
  createdBy: dto.createdBy,
  createdAt: dto.createdAt,
  updatedAt: dto.updatedAt,
})

// ─── Thunks ───────────────────────────────────────────────────────────────────

const initialState: TicketState = {
  items: [],
  current: null,
  openCount: 0,
  isLoading: false,
  isSaving: false,
  error: null,
}

export const fetchTickets = createAsyncThunk<TicketSummaryDto[], TicketQueryParams | undefined>(
  'ticket/fetchTickets',
  async (params, { rejectWithValue }) => {
    try {
      return await ticketApi.getTickets(params)
    } catch (err) {
      return rejectWithValue(errMsg(err))
    }
  }
)

export const fetchTicket = createAsyncThunk<TicketDto, number>(
  'ticket/fetchTicket',
  async (ticketId, { rejectWithValue }) => {
    try {
      return await ticketApi.getTicket(ticketId)
    } catch (err) {
      return rejectWithValue(errMsg(err))
    }
  }
)

export const fetchOpenCount = createAsyncThunk<number>(
  'ticket/fetchOpenCount',
  async (_, { rejectWithValue }) => {
    try {
      return await ticketApi.getOpenCount()
    } catch (err) {
      return rejectWithValue(errMsg(err))
    }
  }
)

export const createTicket = createAsyncThunk<TicketDto, CreateTicketRequest>(
  'ticket/createTicket',
  async (payload, { rejectWithValue }) => {
    try {
      return await ticketApi.createTicket(payload)
    } catch (err) {
      return rejectWithValue(errMsg(err))
    }
  }
)

export const updateTicket = createAsyncThunk<
  TicketDto,
  { ticketId: number; payload: UpdateTicketRequest }
>('ticket/updateTicket', async ({ ticketId, payload }, { rejectWithValue }) => {
  try {
    return await ticketApi.updateTicket(ticketId, payload)
  } catch (err) {
    return rejectWithValue(errMsg(err))
  }
})

export const addComment = createAsyncThunk<
  TicketDto,
  { ticketId: number; payload: AddCommentRequest }
>('ticket/addComment', async ({ ticketId, payload }, { rejectWithValue }) => {
  try {
    return await ticketApi.addComment(ticketId, payload)
  } catch (err) {
    return rejectWithValue(errMsg(err))
  }
})

export const deleteTicket = createAsyncThunk<number, number>(
  'ticket/deleteTicket',
  async (ticketId, { rejectWithValue }) => {
    try {
      await ticketApi.deleteTicket(ticketId)
      return ticketId
    } catch (err) {
      return rejectWithValue(errMsg(err))
    }
  }
)

// ─── Slice ────────────────────────────────────────────────────────────────────

const ticketSlice = createSlice({
  name: 'ticket',
  initialState,
  reducers: {
    clearCurrentTicket(state) {
      state.current = null
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchTickets.pending, state => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchTickets.fulfilled, (state, action) => {
        state.isLoading = false
        state.items = action.payload
      })
      .addCase(fetchTickets.rejected, (state, action) => {
        state.isLoading = false
        state.error = String(action.payload)
      })

    builder
      .addCase(fetchTicket.pending, state => {
        state.isLoading = true
      })
      .addCase(fetchTicket.fulfilled, (state, action) => {
        state.isLoading = false
        state.current = action.payload
      })
      .addCase(fetchTicket.rejected, (state, action) => {
        state.isLoading = false
        state.error = String(action.payload)
      })

    builder.addCase(fetchOpenCount.fulfilled, (state, action) => {
      state.openCount = action.payload
    })

    builder
      .addCase(createTicket.pending, state => {
        state.isSaving = true
      })
      .addCase(createTicket.fulfilled, (state, action) => {
        state.isSaving = false
        state.current = action.payload
        state.items.unshift(summaryFromDto(action.payload, 0))
      })
      .addCase(createTicket.rejected, (state, action) => {
        state.isSaving = false
        state.error = String(action.payload)
      })

    builder
      .addCase(updateTicket.pending, state => {
        state.isSaving = true
      })
      .addCase(updateTicket.fulfilled, (state, action) => {
        state.isSaving = false
        state.current = action.payload
        const idx = state.items.findIndex(t => t.id === action.payload.id)
        if (idx !== -1) {
          const prev = state.items[idx]
          state.items[idx] = { ...summaryFromDto(action.payload), commentCount: prev.commentCount }
        }
      })
      .addCase(updateTicket.rejected, (state, action) => {
        state.isSaving = false
        state.error = String(action.payload)
      })

    builder.addCase(addComment.fulfilled, (state, action) => {
      state.current = action.payload
      const idx = state.items.findIndex(t => t.id === action.payload.id)
      if (idx !== -1) state.items[idx].commentCount = action.payload.comments.length
    })

    builder.addCase(deleteTicket.fulfilled, (state, action) => {
      state.items = state.items.filter(t => t.id !== action.payload)
      if (state.current?.id === action.payload) state.current = null
    })
  },
})

export const { clearCurrentTicket } = ticketSlice.actions
export default ticketSlice.reducer
