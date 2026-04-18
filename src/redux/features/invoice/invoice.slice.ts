import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type {
  Invoice,
  InvoiceFilters,
  InvoiceState,
  InvoiceSummary,
  ConvertQuoteToInvoiceRequest,
  CreatePartialInvoiceRequest,
  UpdateInvoiceRequest,
  UpdateInvoiceStatusRequest,
  AddPaymentRequest,
  UpdatePaymentRequest,
} from './invoice.types'
import invoiceApi from '@/services/api/invoiceApi'

const toInvoiceSummary = (invoice: Invoice): InvoiceSummary => ({
  id: invoice.id,
  number: invoice.number,
  clientName: invoice.clientName,
  subject: invoice.subject,
  invoiceType: invoice.invoiceType,
  status: invoice.status,
  totalTtc: invoice.totals.totalTtc,
  paidAmount: invoice.paidAmount,
  remainingAmount: invoice.remainingAmount,
  issueDate: invoice.issueDate,
  dueDate: invoice.dueDate,
  quoteId: invoice.quoteId,
  quoteNumber: invoice.quoteNumber,
  parentInvoiceId: invoice.parentInvoiceId,
  createdAt: invoice.createdAt,
})

export const initialState: InvoiceState = {
  items: [],
  currentInvoice: null,
  invoiceHistory: [],
  metrics: null,
  loading: false,
  saving: false,
  error: null,
  filters: {},
  pagination: { page: 0, limit: 20, total: 0, pages: 0 },
}

// ─── Async thunks ──────────────────────────────────────────────────────────────

export const fetchInvoices = createAsyncThunk(
  'invoices/fetchAll',
  async ({ filters, page, limit }: { filters?: InvoiceFilters; page?: number; limit?: number }) => {
    const response = await invoiceApi.getInvoices(filters)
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

export const fetchInvoiceById = createAsyncThunk('invoices/fetchById', async (id: number) => {
  return await invoiceApi.getInvoiceById(id)
})

export const fetchInvoiceHistory = createAsyncThunk('invoices/fetchHistory', async (id: number) => {
  return await invoiceApi.getInvoiceHistory(id)
})

export const fetchInvoiceMetrics = createAsyncThunk('invoices/fetchMetrics', async () => {
  return await invoiceApi.getMetrics()
})

export const convertQuoteToInvoice = createAsyncThunk(
  'invoices/convertFromQuote',
  async ({ quoteId, data }: { quoteId: number; data: ConvertQuoteToInvoiceRequest }) => {
    return await invoiceApi.convertQuoteToInvoice(quoteId, data)
  }
)

export const createPartialInvoice = createAsyncThunk(
  'invoices/createPartial',
  async ({ parentId, data }: { parentId: number; data: CreatePartialInvoiceRequest }) => {
    return await invoiceApi.createPartialInvoice(parentId, data)
  }
)

export const updateInvoice = createAsyncThunk(
  'invoices/update',
  async ({ id, data }: { id: number; data: UpdateInvoiceRequest }) => {
    return await invoiceApi.updateInvoice(id, data)
  }
)

export const updateInvoiceStatus = createAsyncThunk(
  'invoices/updateStatus',
  async ({ id, data }: { id: number; data: UpdateInvoiceStatusRequest }) => {
    return await invoiceApi.updateInvoiceStatus(id, data)
  }
)

export const addPayment = createAsyncThunk(
  'invoices/addPayment',
  async ({
    id,
    data,
    receiptFile,
  }: {
    id: number
    data: AddPaymentRequest
    receiptFile?: File
  }) => {
    return await invoiceApi.addPayment(id, data, receiptFile)
  }
)

export const removePayment = createAsyncThunk(
  'invoices/removePayment',
  async ({ invoiceId, paymentId }: { invoiceId: number; paymentId: number }) => {
    return await invoiceApi.removePayment(invoiceId, paymentId)
  }
)

export const updatePayment = createAsyncThunk(
  'invoices/updatePayment',
  async ({
    invoiceId,
    paymentId,
    data,
    receiptFile,
  }: {
    invoiceId: number
    paymentId: number
    data: UpdatePaymentRequest
    receiptFile?: File
  }) => {
    return await invoiceApi.updatePayment(invoiceId, paymentId, data, receiptFile)
  }
)

export const generateInvoicePdf = createAsyncThunk('invoices/generatePDF', async (id: number) => {
  const url = await invoiceApi.generatePdf(id)
  return { id, url }
})

export const regenerateInvoicePdf = createAsyncThunk(
  'invoices/regeneratePDF',
  async (id: number) => {
    const url = await invoiceApi.regeneratePdf(id)
    return { id, url }
  }
)

export const deleteInvoice = createAsyncThunk('invoices/delete', async (id: number) => {
  await invoiceApi.deleteInvoice(id)
  return id
})

// ─── Slice ─────────────────────────────────────────────────────────────────────

const invoiceSlice = createSlice({
  name: 'invoices',
  initialState,
  reducers: {
    setFilters: (state: InvoiceState, action: PayloadAction<Partial<InvoiceFilters>>) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearFilters: state => {
      state.filters = {}
    },
    clearCurrentInvoice: state => {
      state.currentInvoice = null
      state.invoiceHistory = []
    },
    clearInvoiceHistory: state => {
      state.invoiceHistory = []
    },
    clearError: state => {
      state.error = null
    },
  },

  extraReducers: builder => {
    // fetchInvoices
    builder.addCase(fetchInvoices.pending, state => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchInvoices.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.data
      state.pagination = action.payload.pagination
    })
    builder.addCase(fetchInvoices.rejected, (state, action) => {
      state.loading = false
      state.error = action.error.message ?? 'Erreur lors du chargement des factures'
    })

    // fetchInvoiceById
    builder.addCase(fetchInvoiceById.pending, state => {
      state.loading = true
      state.error = null
      state.invoiceHistory = []
    })
    builder.addCase(fetchInvoiceById.fulfilled, (state, action) => {
      state.loading = false
      state.currentInvoice = action.payload
    })
    builder.addCase(fetchInvoiceById.rejected, (state, action) => {
      state.loading = false
      state.error = action.error.message ?? 'Erreur lors du chargement de la facture'
    })

    // fetchInvoiceHistory
    builder.addCase(fetchInvoiceHistory.pending, state => {
      state.loading = true
    })
    builder.addCase(fetchInvoiceHistory.fulfilled, (state, action) => {
      state.loading = false
      state.invoiceHistory = action.payload
    })
    builder.addCase(fetchInvoiceHistory.rejected, (state, action) => {
      state.loading = false
      state.error = action.error.message ?? "Erreur lors du chargement de l'historique"
    })

    // fetchInvoiceMetrics
    builder.addCase(fetchInvoiceMetrics.fulfilled, (state, action) => {
      state.metrics = action.payload
    })

    // convertQuoteToInvoice / createPartialInvoice
    builder.addCase(convertQuoteToInvoice.pending, state => {
      state.saving = true
      state.error = null
    })
    builder.addCase(convertQuoteToInvoice.fulfilled, (state, action) => {
      state.saving = false
      state.currentInvoice = action.payload
      state.items.unshift(toInvoiceSummary(action.payload))
    })
    builder.addCase(convertQuoteToInvoice.rejected, (state, action) => {
      state.saving = false
      state.error = action.error.message ?? 'Erreur lors de la conversion'
    })

    builder.addCase(createPartialInvoice.pending, state => {
      state.saving = true
      state.error = null
    })
    builder.addCase(createPartialInvoice.fulfilled, (state, action) => {
      state.saving = false
      state.currentInvoice = action.payload
      state.items.unshift(toInvoiceSummary(action.payload))
    })
    builder.addCase(createPartialInvoice.rejected, (state, action) => {
      state.saving = false
      state.error = action.error.message ?? 'Erreur lors de la création de la facture partielle'
    })

    // updateInvoice
    builder.addCase(updateInvoice.pending, state => {
      state.saving = true
      state.error = null
    })
    builder.addCase(updateInvoice.fulfilled, (state, action) => {
      state.saving = false
      state.currentInvoice = action.payload
      const idx = state.items.findIndex(i => i.id === action.payload.id)
      if (idx !== -1) state.items[idx] = toInvoiceSummary(action.payload)
    })
    builder.addCase(updateInvoice.rejected, (state, action) => {
      state.saving = false
      state.error = action.error.message ?? 'Erreur lors de la mise à jour'
    })

    // updateInvoiceStatus / addPayment / updatePayment / removePayment — all update currentInvoice + list
    const updateCurrentAndList = (state: InvoiceState, invoice: Invoice) => {
      if (state.currentInvoice?.id === invoice.id) state.currentInvoice = invoice
      const idx = state.items.findIndex(i => i.id === invoice.id)
      if (idx !== -1) state.items[idx] = toInvoiceSummary(invoice)
    }

    builder.addCase(updateInvoiceStatus.fulfilled, (state, action) => {
      updateCurrentAndList(state, action.payload)
    })
    builder.addCase(addPayment.pending, state => {
      state.saving = true
      state.error = null
    })
    builder.addCase(addPayment.fulfilled, (state, action) => {
      state.saving = false
      updateCurrentAndList(state, action.payload)
    })
    builder.addCase(addPayment.rejected, (state, action) => {
      state.saving = false
      state.error = action.error.message ?? "Erreur lors de l'ajout du paiement"
    })
    builder.addCase(removePayment.fulfilled, (state, action) => {
      updateCurrentAndList(state, action.payload)
    })
    builder.addCase(updatePayment.fulfilled, (state, action) => {
      updateCurrentAndList(state, action.payload)
    })

    // PDF
    builder.addCase(generateInvoicePdf.fulfilled, (state, action) => {
      if (state.currentInvoice?.id === action.payload.id) {
        state.currentInvoice.pdfUrl = action.payload.url
      }
    })
    builder.addCase(regenerateInvoicePdf.fulfilled, (state, action) => {
      if (state.currentInvoice?.id === action.payload.id) {
        state.currentInvoice.pdfUrl = action.payload.url
      }
    })

    // delete
    builder.addCase(deleteInvoice.fulfilled, (state, action) => {
      state.items = state.items.filter(i => i.id !== action.payload)
      if (state.currentInvoice?.id === action.payload) state.currentInvoice = null
    })
  },
})

export const { setFilters, clearFilters, clearCurrentInvoice, clearInvoiceHistory, clearError } =
  invoiceSlice.actions

export const invoiceReducer = invoiceSlice.reducer
