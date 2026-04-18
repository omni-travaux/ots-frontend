import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type {
  ExpenseState,
  ExpenseFilters,
  CreateExpenseRequest,
  UpdateExpenseRequest,
} from './expense.types'
import expenseApi from '@/services/api/expenseApi'

export const initialState: ExpenseState = {
  items: [],
  currentExpense: null,
  metrics: null,
  loading: false,
  saving: false,
  error: null,
  filters: {},
  pagination: { page: 0, limit: 20, total: 0, pages: 0 },
}

// ─── Async thunks ──────────────────────────────────────────────────────────────

export const fetchExpenses = createAsyncThunk(
  'expenses/fetchAll',
  async ({ filters, page, limit }: { filters?: ExpenseFilters; page?: number; limit?: number }) => {
    const response = await expenseApi.getExpenses(filters, page ?? 0, limit ?? 20)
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

export const fetchExpenseById = createAsyncThunk('expenses/fetchById', async (id: number) => {
  return await expenseApi.getExpenseById(id)
})

export const fetchExpenseMetrics = createAsyncThunk(
  'expenses/fetchMetrics',
  async (params?: { projectId?: number; clientId?: number }) => {
    return await expenseApi.getMetrics(params?.projectId, params?.clientId)
  }
)

export const createExpense = createAsyncThunk(
  'expenses/create',
  async ({ data, receiptFile }: { data: CreateExpenseRequest; receiptFile?: File }) => {
    return await expenseApi.createExpense(data, receiptFile)
  }
)

export const updateExpense = createAsyncThunk(
  'expenses/update',
  async ({
    id,
    data,
    receiptFile,
  }: {
    id: number
    data: UpdateExpenseRequest
    receiptFile?: File
  }) => {
    return await expenseApi.updateExpense(id, data, receiptFile)
  }
)

export const deleteExpense = createAsyncThunk('expenses/delete', async (id: number) => {
  await expenseApi.deleteExpense(id)
  return id
})

// ─── Slice ─────────────────────────────────────────────────────────────────────

const expenseSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    setFilters: (state: ExpenseState, action: PayloadAction<Partial<ExpenseFilters>>) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearFilters: state => {
      state.filters = {}
    },
    clearCurrentExpense: state => {
      state.currentExpense = null
    },
    clearError: state => {
      state.error = null
    },
  },

  extraReducers: builder => {
    // fetchExpenses
    builder.addCase(fetchExpenses.pending, state => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchExpenses.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload.data
      state.pagination = action.payload.pagination
    })
    builder.addCase(fetchExpenses.rejected, (state, action) => {
      state.loading = false
      state.error = action.error.message ?? 'Erreur lors du chargement des dépenses'
    })

    // fetchExpenseById
    builder.addCase(fetchExpenseById.pending, state => {
      state.loading = true
      state.error = null
    })
    builder.addCase(fetchExpenseById.fulfilled, (state, action) => {
      state.loading = false
      state.currentExpense = action.payload
    })
    builder.addCase(fetchExpenseById.rejected, (state, action) => {
      state.loading = false
      state.error = action.error.message ?? 'Erreur lors du chargement de la dépense'
    })

    // fetchExpenseMetrics
    builder.addCase(fetchExpenseMetrics.fulfilled, (state, action) => {
      state.metrics = action.payload
    })

    // createExpense
    builder.addCase(createExpense.pending, state => {
      state.saving = true
      state.error = null
    })
    builder.addCase(createExpense.fulfilled, (state, action) => {
      state.saving = false
      state.currentExpense = action.payload
      const summary = {
        id: action.payload.id,
        number: action.payload.number,
        date: action.payload.date,
        amount: action.payload.amount,
        taxAmount: action.payload.taxAmount,
        isTaxRecoverable: action.payload.isTaxRecoverable,
        category: action.payload.category,
        description: action.payload.description,
        vendorName: action.payload.vendorName,
        paymentMethod: action.payload.paymentMethod,
        projectId: action.payload.projectId,
        projectName: action.payload.projectName,
        invoiceId: action.payload.invoiceId,
        invoiceNumber: action.payload.invoiceNumber,
        clientId: action.payload.clientId,
        clientName: action.payload.clientName,
        createdAt: action.payload.createdAt,
      }
      state.items.unshift(summary)
    })
    builder.addCase(createExpense.rejected, (state, action) => {
      state.saving = false
      state.error = action.error.message ?? 'Erreur lors de la création de la dépense'
    })

    // updateExpense
    builder.addCase(updateExpense.pending, state => {
      state.saving = true
      state.error = null
    })
    builder.addCase(updateExpense.fulfilled, (state, action) => {
      state.saving = false
      state.currentExpense = action.payload
      const idx = state.items.findIndex(i => i.id === action.payload.id)
      if (idx !== -1) {
        state.items[idx] = {
          id: action.payload.id,
          number: action.payload.number,
          date: action.payload.date,
          amount: action.payload.amount,
          taxAmount: action.payload.taxAmount,
          isTaxRecoverable: action.payload.isTaxRecoverable,
          category: action.payload.category,
          description: action.payload.description,
          vendorName: action.payload.vendorName,
          paymentMethod: action.payload.paymentMethod,
          projectId: action.payload.projectId,
          projectName: action.payload.projectName,
          invoiceId: action.payload.invoiceId,
          invoiceNumber: action.payload.invoiceNumber,
          clientId: action.payload.clientId,
          clientName: action.payload.clientName,
          createdAt: action.payload.createdAt,
        }
      }
    })
    builder.addCase(updateExpense.rejected, (state, action) => {
      state.saving = false
      state.error = action.error.message ?? 'Erreur lors de la mise à jour de la dépense'
    })

    // deleteExpense
    builder.addCase(deleteExpense.fulfilled, (state, action) => {
      state.items = state.items.filter(i => i.id !== action.payload)
      if (state.currentExpense?.id === action.payload) state.currentExpense = null
    })
  },
})

export const { setFilters, clearFilters, clearCurrentExpense, clearError } = expenseSlice.actions
export const expenseReducer = expenseSlice.reducer
