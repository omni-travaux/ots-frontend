import apiClient from './axiosConfig'
import type {
  Quote,
  QuoteSummary,
  QuoteHistory,
  QuoteFilters,
  CreateQuoteRequest,
  UpdateQuoteRequest,
  UpdateQuoteStatusRequest,
  DuplicateQuoteRequest,
} from '../../redux/features/quote/quote.types'

const quoteApi = {
  getQuotes: async (filters?: QuoteFilters) => {
    const params = new URLSearchParams()
    if (filters?.clientId) params.append('clientId', filters.clientId.toString())
    if (filters?.projectId) params.append('projectId', filters.projectId.toString())
    if (filters?.status) params.append('status', filters.status)
    if (filters?.search) params.append('search', filters.search)
    if (filters?.page !== undefined) params.append('page', filters.page.toString())
    if (filters?.size !== undefined) params.append('size', filters.size.toString())

    const response = await apiClient.get<{
      content: QuoteSummary[]
      totalElements: number
      totalPages: number
    }>(`/quotes?${params.toString()}`)
    return response.data
  },

  getQuoteById: async (id: number) => {
    const response = await apiClient.get<Quote>(`/quotes/${id}`)
    return response.data
  },

  createQuote: async (data: CreateQuoteRequest) => {
    const response = await apiClient.post<Quote>('/quotes', data)
    return response.data
  },

  updateQuote: async (id: number, data: UpdateQuoteRequest) => {
    const response = await apiClient.put<Quote>(`/quotes/${id}`, data)
    return response.data
  },

  updateQuoteStatus: async (id: number, data: UpdateQuoteStatusRequest) => {
    const response = await apiClient.patch<Quote>(`/quotes/${id}/status`, data)
    return response.data
  },

  duplicateQuote: async (id: number, data?: DuplicateQuoteRequest) => {
    const response = await apiClient.post<Quote>(`/quotes/${id}/duplicate`, data ?? {})
    return response.data
  },

  getQuoteHistory: async (id: number) => {
    const response = await apiClient.get<QuoteHistory[]>(`/quotes/${id}/history`)
    return response.data
  },

  generatePdf: async (id: number) => {
    const response = await apiClient.post<{ url: string }>(`/quotes/${id}/pdf`)
    return response.data.url
  },

  regeneratePdf: async (id: number) => {
    const response = await apiClient.post<{ url: string }>(`/quotes/${id}/pdf/regenerate`)
    return response.data.url
  },

  deleteQuote: async (id: number) => {
    await apiClient.delete(`/quotes/${id}`)
  },

  markExpiredQuotes: async () => {
    const response = await apiClient.post<{ expiredCount: number }>('/quotes/expire')
    return response.data.expiredCount
  },
}

export default quoteApi
