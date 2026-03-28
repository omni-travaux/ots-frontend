import apiClient from './axiosConfig'
import type {
  Expense,
  ExpenseSummary,
  ExpenseMetrics,
  ExpenseFilters,
  CreateExpenseRequest,
  UpdateExpenseRequest,
} from '../../redux/features/expense/expense.types'

const expenseApi = {
  getExpenses: async (filters?: ExpenseFilters, page = 0, size = 20) => {
    const params = new URLSearchParams()
    if (filters?.projectId) params.append('projectId', filters.projectId.toString())
    if (filters?.clientId) params.append('clientId', filters.clientId.toString())
    if (filters?.invoiceId) params.append('invoiceId', filters.invoiceId.toString())
    if (filters?.category) params.append('category', filters.category)
    if (filters?.search) params.append('search', filters.search)
    if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom)
    if (filters?.dateTo) params.append('dateTo', filters.dateTo)
    if (filters?.sort) params.append('sort', filters.sort)
    params.append('page', page.toString())
    params.append('size', size.toString())

    const response = await apiClient.get<{
      content: ExpenseSummary[]
      totalElements: number
      totalPages: number
    }>(`/expenses?${params.toString()}`)
    return response.data
  },

  getExpenseById: async (id: number) => {
    const response = await apiClient.get<Expense>(`/expenses/${id}`)
    return response.data
  },

  getMetrics: async (projectId?: number, clientId?: number) => {
    const params = new URLSearchParams()
    if (projectId) params.append('projectId', projectId.toString())
    if (clientId) params.append('clientId', clientId.toString())
    const response = await apiClient.get<ExpenseMetrics>(`/expenses/metrics?${params.toString()}`)
    return response.data
  },

  createExpense: async (data: CreateExpenseRequest, receiptFile?: File) => {
    const formData = new FormData()
    formData.append('expense', new Blob([JSON.stringify(data)], { type: 'application/json' }))
    if (receiptFile) {
      formData.append('receipt', receiptFile)
    }
    const response = await apiClient.post<Expense>('/expenses', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },

  updateExpense: async (id: number, data: UpdateExpenseRequest, receiptFile?: File) => {
    const formData = new FormData()
    formData.append('expense', new Blob([JSON.stringify(data)], { type: 'application/json' }))
    if (receiptFile) {
      formData.append('receipt', receiptFile)
    }
    const response = await apiClient.put<Expense>(`/expenses/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },

  deleteExpense: async (id: number) => {
    await apiClient.delete(`/expenses/${id}`)
  },
}

export default expenseApi
