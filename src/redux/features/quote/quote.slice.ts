import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Quote, QuoteFilters, QuoteState, QuoteSummary } from './quote.types'
import quoteApi from '@/services/api/quoteApi'

const toQuoteSummary = (quote: Quote): QuoteSummary => ({
  id: quote.id,
  number: quote.number,
  clientName: quote.clientName,
  subject: quote.subject,
  status: quote.status,
  totalTtc: quote.totals.totalTtc,
  validityDate: quote.validityDate,
  createdAt: quote.createdAt,
})

export const initialState: QuoteState = {
  items: [],
  currentQuote: null,
  quoteHistory: [],
  loading: false,
  saving: false,
  error: null,
  filters: {},
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  },
}

export const fetchQuotes = createAsyncThunk(
  'quotes/fetchAll',
  async ({ filters, page, limit }: { filters?: QuoteFilters; page?: number; limit?: number }) => {
    const response = await quoteApi.getQuotes(filters)
    return {
      data: response.content || [],
      pagination: {
        page: page ?? 0,
        limit: limit ?? 20,
        total: response.totalElements || 0,
        pages: response.totalPages || 0,
      },
    }
  }
)

export const fetchQuoteById = createAsyncThunk('quotes/fetchById', async (id: number) => {
  return await quoteApi.getQuoteById(id)
})

export const fetchQuoteHistory = createAsyncThunk('quotes/fetchHistory', async (id: number) => {
  return await quoteApi.getQuoteHistory(id)
})

export const createQuote = createAsyncThunk('quotes/create', async (quoteData: Partial<Quote>) => {
  const lines = (quoteData.lines ?? []).map(line => ({
    lineOrder: line.lineOrder,
    lineType: line.lineType,
    product: line.product,
    metadata: line.metadata,
  }))

  const response = await quoteApi.createQuote({
    clientId: quoteData.clientId!,
    projectId: quoteData.projectId,
    validityDate: quoteData.validityDate!,
    subject: quoteData.subject ?? '',
    description: quoteData.description,
    startPlanned: quoteData.startPlanned,
    endPlanned: quoteData.endPlanned,
    workLocation: quoteData.workLocation,
    execution: quoteData.execution,
    lines,
    specificConditions: quoteData.specificConditions,
    internalNotes: quoteData.internalNotes,
  })
  return response
})

export const updateQuote = createAsyncThunk(
  'quotes/update',
  async ({ id, updates }: { id: number; updates: Partial<Quote> }) => {
    const lines = updates.lines?.map(line => ({
      lineOrder: line.lineOrder,
      lineType: line.lineType,
      product: line.product,
      metadata: line.metadata,
    }))

    const response = await quoteApi.updateQuote(id, {
      clientId: updates.clientId,
      projectId: updates.projectId,
      subject: updates.subject,
      description: updates.description,
      validityDate: updates.validityDate,
      startPlanned: updates.startPlanned,
      endPlanned: updates.endPlanned,
      workLocation: updates.workLocation,
      execution: updates.execution,
      lines,
      specificConditions: updates.specificConditions,
      internalNotes: updates.internalNotes,
    })
    return response
  }
)
export const updateQuoteStatus = createAsyncThunk(
  'quotes/updateStatus',
  async ({ id, status, reason }: { id: number; status: Quote['status']; reason?: string }) => {
    const response = await quoteApi.updateQuoteStatus(id, { status, comment: reason })
    return response
  }
)

export const duplicateQuote = createAsyncThunk('quotes/duplicate', async (id: number) => {
  const response = await quoteApi.duplicateQuote(id)
  return response
})

export const deleteQuote = createAsyncThunk('quotes/delete', async (id: number) => {
  await quoteApi.deleteQuote(id)
  return id
})

export const generatePdf = createAsyncThunk('quotes/generatePDF', async (id: number) => {
  const url = await quoteApi.generatePdf(id)
  return { id, url }
})

export const regeneratePdf = createAsyncThunk('quotes/regeneratePDF', async (id: number) => {
  const url = await quoteApi.regeneratePdf(id)
  return { id, url }
})

const quoteSlice = createSlice({
  name: 'quotes',
  initialState,
  reducers: {
    setFilters: (state: QuoteState, action: PayloadAction<Partial<QuoteFilters>>) => {
      state.filters = { ...state.filters, ...action.payload }
    },

    clearFilters: state => {
      state.filters = {}
    },

    setCurrentQuote: (state: QuoteState, action: PayloadAction<Quote | null>) => {
      state.currentQuote = action.payload
    },

    initNewQuote: (
      state: QuoteState,
      action: PayloadAction<{ clientId?: number; projectId?: number }>
    ) => {
      const today = new Date().toISOString()
      const validityDate = new Date()
      validityDate.setDate(validityDate.getDate() + 30)

      state.currentQuote = {
        id: 0,
        number: 'AUTO',
        version: 1,
        clientId: action.payload.clientId ?? 0,
        clientName: '', // Will be populated when client is selected
        projectId: action.payload.projectId,
        projectName: undefined,
        status: 'DRAFT',
        validityDate: validityDate.toISOString().split('T')[0],
        subject: '',
        lines: [],
        totals: {
          totalHt: '0.00',
          taxTotal: '0.00',
          totalTtc: '0.00',
        },
        createdAt: today,
        updatedAt: today,
      }
    },

    updateCurrentQuoteField: <K extends keyof Quote>(
      state: QuoteState,
      action: PayloadAction<{ field: K; value: Quote[K] }>
    ) => {
      if (!state.currentQuote) return
      state.currentQuote[action.payload.field] = action.payload.value
    },
    reorderLines: (
      state: QuoteState,
      action: PayloadAction<{ fromIndex: number; toIndex: number }>
    ) => {
      if (!state.currentQuote) return

      const { fromIndex, toIndex } = action.payload
      const [movedLine] = state.currentQuote.lines.splice(fromIndex, 1)
      state.currentQuote.lines.splice(toIndex, 0, movedLine)

      state.currentQuote.lines.forEach((line, index) => {
        line.lineOrder = index + 1
      })
    },

    clearError: state => {
      state.error = null
    },

    clearQuoteHistory: state => {
      state.quoteHistory = []
    },

    clearCurrentQuote: state => {
      state.currentQuote = null
      state.quoteHistory = []
    },
  },

  extraReducers: builder => {
    builder.addCase(fetchQuotes.pending, state => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchQuotes.fulfilled, (state: QuoteState, action) => {
      state.loading = false
      state.items = action.payload.data
      state.pagination = action.payload.pagination
    })
    builder.addCase(fetchQuotes.rejected, (state: QuoteState, action) => {
      state.loading = false
      state.error = action.error.message ?? 'Error loading quotes'
    })

    builder.addCase(fetchQuoteById.pending, state => {
      state.loading = true
      state.error = null
      state.quoteHistory = []
    })
    builder.addCase(fetchQuoteById.fulfilled, (state: QuoteState, action) => {
      state.loading = false
      state.currentQuote = action.payload
    })
    builder.addCase(fetchQuoteById.rejected, (state: QuoteState, action) => {
      state.loading = false
      state.error = action.error.message ?? 'Error loading quote'
    })

    builder.addCase(fetchQuoteHistory.pending, state => {
      state.loading = true
    })
    builder.addCase(fetchQuoteHistory.fulfilled, (state: QuoteState, action) => {
      state.loading = false
      state.quoteHistory = action.payload
    })
    builder.addCase(fetchQuoteHistory.rejected, (state: QuoteState, action) => {
      state.loading = false
      state.error = action.error.message ?? 'Error loading history'
    })

    builder.addCase(createQuote.pending, state => {
      state.saving = true
      state.error = null
    })
    builder.addCase(createQuote.fulfilled, (state: QuoteState, action) => {
      state.saving = false
      state.currentQuote = action.payload
      state.items.unshift(toQuoteSummary(action.payload))
    })
    builder.addCase(createQuote.rejected, (state: QuoteState, action) => {
      state.saving = false
      state.error = action.error.message ?? 'Error creating quote'
    })

    builder.addCase(updateQuote.pending, state => {
      state.saving = true
      state.error = null
    })
    builder.addCase(updateQuote.fulfilled, (state: QuoteState, action) => {
      state.saving = false
      state.currentQuote = action.payload
      const index = state.items.findIndex(d => d.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = toQuoteSummary(action.payload)
      }
    })
    builder.addCase(updateQuote.rejected, (state: QuoteState, action) => {
      state.saving = false
      state.error = action.error.message ?? 'Error updating quote'
    })

    builder.addCase(updateQuoteStatus.fulfilled, (state: QuoteState, action) => {
      if (state.currentQuote?.id === action.payload.id) {
        state.currentQuote = action.payload
      }
      const index = state.items.findIndex(d => d.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = toQuoteSummary(action.payload)
      }
    })

    builder.addCase(deleteQuote.fulfilled, (state: QuoteState, action) => {
      state.items = state.items.filter(d => d.id !== action.payload)
      if (state.currentQuote?.id === action.payload) {
        state.currentQuote = null
      }
    })

    builder.addCase(duplicateQuote.fulfilled, (state: QuoteState, action) => {
      state.items.unshift(toQuoteSummary(action.payload))
      state.currentQuote = action.payload
    })

    builder.addCase(generatePdf.fulfilled, (state, action) => {
      if (state.currentQuote?.id === action.payload.id) {
        state.currentQuote.pdfUrl = action.payload.url
      }
    })

    builder.addCase(regeneratePdf.fulfilled, (state, action) => {
      if (state.currentQuote?.id === action.payload.id) {
        state.currentQuote.pdfUrl = action.payload.url
      }
    })
  },
})

export const {
  setFilters,
  clearFilters,
  setCurrentQuote,
  initNewQuote,
  updateCurrentQuoteField,
  reorderLines,
  clearError,
  clearQuoteHistory,
  clearCurrentQuote,
} = quoteSlice.actions

export const quoteReducer = quoteSlice.reducer
