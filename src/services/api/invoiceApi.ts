import apiClient from './axiosConfig'
import type {
  Invoice,
  InvoiceSummary,
  InvoiceHistory,
  InvoiceMetricsDto,
  InvoiceFilters,
  ConvertQuoteToInvoiceRequest,
  CreatePartialInvoiceRequest,
  UpdateInvoiceRequest,
  UpdateInvoiceStatusRequest,
  AddPaymentRequest,
  UpdatePaymentRequest,
} from '../../redux/features/invoice/invoice.types'

const invoiceApi = {
  getInvoices: async (filters?: InvoiceFilters) => {
    const params = new URLSearchParams()
    if (filters?.clientId) params.append('clientId', filters.clientId.toString())
    if (filters?.projectId) params.append('projectId', filters.projectId.toString())
    if (filters?.status) params.append('status', filters.status)
    if (filters?.invoiceType) params.append('invoiceType', filters.invoiceType)
    if (filters?.overdueOnly) params.append('overdueOnly', 'true')
    if (filters?.search) params.append('search', filters.search)
    if (filters?.quoteId) params.append('quoteId', filters.quoteId.toString())
    if (filters?.startDate) params.append('startDate', filters.startDate)
    if (filters?.endDate) params.append('endDate', filters.endDate)

    const response = await apiClient.get<{
      content: InvoiceSummary[]
      totalElements: number
      totalPages: number
    }>(`/invoices?${params.toString()}`)
    return response.data
  },

  getInvoiceById: async (id: number) => {
    const response = await apiClient.get<Invoice>(`/invoices/${id}`)
    return response.data
  },

  getMetrics: async () => {
    const response = await apiClient.get<InvoiceMetricsDto>('/invoices/metrics')
    return response.data
  },

  convertQuoteToInvoice: async (quoteId: number, data: ConvertQuoteToInvoiceRequest) => {
    const response = await apiClient.post<Invoice>(`/quotes/${quoteId}/convert-to-invoice`, data)
    return response.data
  },

  createPartialInvoice: async (parentInvoiceId: number, data: CreatePartialInvoiceRequest) => {
    const response = await apiClient.post<Invoice>(`/invoices/${parentInvoiceId}/partial`, data)
    return response.data
  },

  updateInvoice: async (id: number, data: UpdateInvoiceRequest) => {
    const response = await apiClient.put<Invoice>(`/invoices/${id}`, data)
    return response.data
  },

  updateInvoiceStatus: async (id: number, data: UpdateInvoiceStatusRequest) => {
    const response = await apiClient.patch<Invoice>(`/invoices/${id}/status`, data)
    return response.data
  },

  addPayment: async (id: number, data: AddPaymentRequest, receiptFile?: File) => {
    const formData = new FormData()
    formData.append('payment', new Blob([JSON.stringify(data)], { type: 'application/json' }))
    if (receiptFile) {
      formData.append('receipt', receiptFile)
    }
    const response = await apiClient.post<Invoice>(`/invoices/${id}/payments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },

  removePayment: async (invoiceId: number, paymentId: number) => {
    const response = await apiClient.delete<Invoice>(`/invoices/${invoiceId}/payments/${paymentId}`)
    return response.data
  },

  updatePayment: async (
    invoiceId: number,
    paymentId: number,
    data: UpdatePaymentRequest,
    receiptFile?: File
  ) => {
    const formData = new FormData()
    formData.append('payment', new Blob([JSON.stringify(data)], { type: 'application/json' }))
    if (receiptFile) {
      formData.append('receipt', receiptFile)
    }
    const response = await apiClient.put<Invoice>(
      `/invoices/${invoiceId}/payments/${paymentId}`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    )
    return response.data
  },

  getInvoiceHistory: async (id: number) => {
    const response = await apiClient.get<InvoiceHistory[]>(`/invoices/${id}/history`)
    return response.data
  },

  generatePdf: async (id: number) => {
    const response = await apiClient.post<{ url: string }>(`/invoices/${id}/pdf`)
    return response.data.url
  },

  regeneratePdf: async (id: number) => {
    const response = await apiClient.post<{ url: string }>(`/invoices/${id}/pdf/regenerate`)
    return response.data.url
  },

  deleteInvoice: async (id: number) => {
    await apiClient.delete(`/invoices/${id}`)
  },
}

export default invoiceApi
