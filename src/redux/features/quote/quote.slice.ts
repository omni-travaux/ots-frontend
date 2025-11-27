import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import type { Quote, QuoteFilters, QuoteState } from './quote.types'
import { quoteApi } from '@/services/api/quoteApi'

export const initialState: QuoteState = {
  items: [
    {
      id: 1,
      number: 'DEV-2025-001',
      version: 1,
      client: {
        id: 1,
        name: 'Ahmed',
        email: 'Ahmed@gmail.com',
        company: {
          name: 'Acme Corporation',
          ice: '001234567890123',
          city: 'Casablanca',
          address: '123 Boulevard Mohammed V, Casablanca',
        },
      },
      clientId: 1,
      dates: {
        created: '2025-11-15',
        validity: '2025-12-15',
      },
      subject: 'Développement Application Web',
      description: "Développement d'une application web complète avec dashboard admin",
      status: 'sent',
      totals: {
        subtotal: { amount: 50000, currency: 'MAD' },
        discount: { amount: 2500, currency: 'MAD' },
        subtotalAfterDiscount: { amount: 47500, currency: 'MAD' },
        tax: { amount: 9500, currency: 'MAD' },
        total: { amount: 57000, currency: 'MAD' },
      },
      paymentTerms: {
        conditions: 'Paiement à 30 jours',
        methods: ['Virement bancaire', 'Chèque'],
        deposit: {
          percentage: 30,
          amount: { amount: 17100, currency: 'MAD' },
          required: true,
        },
      },
      lines: [
        {
          id: 1,
          order: 0,
          lineType: 'service',
          designation: 'Développement Backend',
          description: 'API REST avec Node.js et Express',
          quantity: { value: 10, unit: 'jour' },
          amounts: {
            unitPrice: { amount: 3000, currency: 'MAD' },
            discount: { percentage: 5, amount: { amount: 1500, currency: 'MAD' } },
            priceAfterDiscount: { amount: 28500, currency: 'MAD' },
            subtotal: { amount: 30000, currency: 'MAD' },
            tax: { amount: 5700, currency: 'MAD' },
            total: { amount: 34200, currency: 'MAD' },
          },
          taxRate: 20,
        },
        {
          id: 2,
          order: 1,
          lineType: 'service',
          designation: 'Développement Frontend',
          description: 'Interface utilisateur avec React',
          quantity: { value: 8, unit: 'jour' },
          amounts: {
            unitPrice: { amount: 2500, currency: 'MAD' },
            discount: { percentage: 5, amount: { amount: 1000, currency: 'MAD' } },
            priceAfterDiscount: { amount: 19000, currency: 'MAD' },
            subtotal: { amount: 20000, currency: 'MAD' },
            tax: { amount: 3800, currency: 'MAD' },
            total: { amount: 22800, currency: 'MAD' },
          },
          taxRate: 20,
        },
      ],
      workLocation: {
        address: '123 Boulevard Mohammed V',
        city: 'Casablanca',
        postalCode: '20000',
        country: 'Maroc',
      },
      execution: {
        delayDays: 30,
        startDate: '2025-12-01',
        endDate: '2025-12-31',
        estimatedHours: 144,
        complexity: 'medium',
      },
      specificConditions: 'Support technique inclus pendant 3 mois',
      internalNotes: 'Client prioritaire - respecter les délais',
      history: [
        {
          date: '2025-11-15T10:00:00Z',
          action: 'creation',
          user: { id: 1, name: 'Ahmed Bennani', email: 'ahmed@example.com' },
          comment: 'Création du devis',
        },
        {
          date: '2025-11-15T14:30:00Z',
          action: 'modification',
          user: { id: 1, name: 'Ahmed Bennani', email: 'ahmed@example.com' },
          comment: 'Ajout de lignes de service',
        },
        {
          date: '2025-11-16T09:00:00Z',
          action: 'emailSent',
          user: { id: 1, name: 'Ahmed Bennani', email: 'ahmed@example.com' },
          comment: 'Envoyé à client@acme.com',
        },
        {
          date: '2025-11-16T09:05:00Z',
          action: 'statusChange',
          oldStatus: 'draft',
          newStatus: 'sent',
          user: { id: 1, name: 'Ahmed Bennani', email: 'ahmed@example.com' },
        },
      ],
      createdBy: { id: 1, name: 'Ahmed Bennani', email: 'ahmed@example.com' },
      createdAt: '2025-11-15T10:00:00Z',
      updatedAt: '2025-11-16T09:05:00Z',
    },
    {
      id: 2,
      number: 'DEV-2025-002',
      version: 1,
      client: {
        id: 2,
        name: 'Fatima Zahra',
        email: 'fatima@example.com',
        contact: {
          phone: '+212 6 12 34 56 78',
          source: 'website',
        },
        createdAt: '2025-01-01T00:00:00Z',
      },
      clientId: 2,
      dates: {
        created: '2025-11-18',
        validity: '2025-12-18',
        accepted: '2025-11-19',
      },
      subject: 'Site Web Vitrine',
      description: 'Site web corporate avec CMS',
      status: 'accepted',
      totals: {
        subtotal: { amount: 25000, currency: 'MAD' },
        discount: { amount: 0, currency: 'MAD' },
        subtotalAfterDiscount: { amount: 25000, currency: 'MAD' },
        tax: { amount: 5000, currency: 'MAD' },
        total: { amount: 30000, currency: 'MAD' },
      },
      paymentTerms: {
        conditions: 'Paiement à la livraison',
        methods: ['Virement bancaire'],
      },
      lines: [
        {
          id: 3,
          order: 0,
          lineType: 'product',
          designation: 'Site Web 5 pages',
          description: 'Design responsive et optimisé SEO',
          quantity: { value: 1, unit: 'piece' },
          amounts: {
            unitPrice: { amount: 25000, currency: 'MAD' },
            discount: { percentage: 0, amount: { amount: 0, currency: 'MAD' } },
            priceAfterDiscount: { amount: 25000, currency: 'MAD' },
            subtotal: { amount: 25000, currency: 'MAD' },
            tax: { amount: 5000, currency: 'MAD' },
            total: { amount: 30000, currency: 'MAD' },
          },
          taxRate: 20,
        },
      ],
      history: [
        {
          date: '2025-11-18T11:00:00Z',
          action: 'creation',
          user: { id: 1, name: 'Ahmed Bennani', email: 'ahmed@example.com' },
        },
        {
          date: '2025-11-18T15:00:00Z',
          action: 'emailSent',
          user: { id: 1, name: 'Ahmed Bennani', email: 'ahmed@example.com' },
          comment: 'Envoyé à fatima@example.com',
        },
        {
          date: '2025-11-19T10:30:00Z',
          action: 'acceptance',
          user: { id: 2, name: 'Fatima Zahra', email: 'fatima@example.com' },
          comment: 'Devis accepté par le client',
        },
        {
          date: '2025-11-19T10:31:00Z',
          action: 'statusChange',
          oldStatus: 'sent',
          newStatus: 'accepted',
          user: { id: 1, name: 'Ahmed Bennani', email: 'ahmed@example.com' },
        },
      ],
      createdBy: { id: 1, name: 'Ahmed Bennani', email: 'ahmed@example.com' },
      createdAt: '2025-11-18T11:00:00Z',
      updatedAt: '2025-11-19T10:31:00Z',
    },
  ],
  currentQuote: null,
  loading: false,
  saving: false,
  error: null,
  filters: {},
  pagination: {
    page: 1,
    limit: 20,
    total: 2,
    pages: 1,
  },
}

export const fetchQuotes = createAsyncThunk(
  'quotes/fetchAll',
  async ({
    filters,
    page = 1,
    limit = 20,
  }: {
    filters?: QuoteFilters
    page?: number
    limit?: number
  }) => {
    return await quoteApi.fetchQuotes(filters, page, limit)
  }
)

export const fetchQuoteById = createAsyncThunk('quotes/fetchById', async (id: number) => {
  return await quoteApi.fetchQuoteById(id)
})

export const createQuote = createAsyncThunk('quotes/create', async (quoteData: Partial<Quote>) => {
  return await quoteApi.createQuote(quoteData)
})

export const updateQuote = createAsyncThunk(
  'quotes/update',
  async ({ id, updates }: { id: number; updates: Partial<Quote> }) => {
    return await quoteApi.updateQuote(id, updates)
  }
)

export const updateQuoteStatus = createAsyncThunk(
  'quotes/updateStatus',
  async ({ id, status, reason }: { id: number; status: Quote['status']; reason?: string }) => {
    return await quoteApi.updateQuoteStatus(id, status, reason)
  }
)

export const duplicateQuote = createAsyncThunk('quotes/duplicate', async (id: number) => {
  return await quoteApi.duplicateQuote(id)
})

export const deleteQuote = createAsyncThunk('quotes/delete', async (id: number) => {
  await quoteApi.deleteQuote(id)
  return id
})

export const generateQuotePDF = createAsyncThunk('quotes/generatePDF', async (id: number) => {
  return await quoteApi.generateQuotePDF(id)
})

export const sendQuoteEmail = createAsyncThunk(
  'quotes/sendEmail',
  async ({ id, email, message }: { id: number; email: string; message?: string }) => {
    return await quoteApi.sendQuoteEmail(id, { email, message })
  }
)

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
        number: 'AUTO',
        clientId: action.payload.clientId,
        projectId: action.payload.projectId,
        dates: {
          created: today,
          validity: validityDate.toISOString(),
        },
        subject: '',
        totals: {
          subtotal: { amount: 0, currency: 'MAD' },
          discount: { amount: 0, currency: 'MAD' },
          subtotalAfterDiscount: { amount: 0, currency: 'MAD' },
          tax: { amount: 0, currency: 'MAD' },
          total: { amount: 0, currency: 'MAD' },
        },
        status: 'draft',
        version: 1,
        history: [],
        lines: [],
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
        line.order = index
      })
    },

    clearError: state => {
      state.error = null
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
    })
    builder.addCase(fetchQuoteById.fulfilled, (state: QuoteState, action) => {
      state.loading = false
      state.currentQuote = action.payload
    })
    builder.addCase(fetchQuoteById.rejected, (state: QuoteState, action) => {
      state.loading = false
      state.error = action.error.message ?? 'Error loading quote'
    })

    builder.addCase(createQuote.pending, state => {
      state.saving = true
      state.error = null
    })
    builder.addCase(createQuote.fulfilled, (state: QuoteState, action) => {
      state.saving = false
      state.currentQuote = action.payload
      state.items.unshift(action.payload)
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
        state.items[index] = action.payload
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
        state.items[index] = action.payload
      }
    })

    builder.addCase(deleteQuote.fulfilled, (state: QuoteState, action) => {
      state.items = state.items.filter(d => d.id !== action.payload)
      if (state.currentQuote?.id === action.payload) {
        state.currentQuote = null
      }
    })

    builder.addCase(duplicateQuote.fulfilled, (state: QuoteState, action) => {
      state.items.unshift(action.payload)
      state.currentQuote = action.payload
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
} = quoteSlice.actions

export const quoteReducer = quoteSlice.reducer
